const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const moment = require('moment');
const {User, Session, Otp} = require('../models');
const {
  Count,
  IsExists,
  Insert,
  FindOne,
  Find,
  CompressImageAndUpload,
  FindAndUpdate,
  Delete,
  Aggregate,
  ValidateEmail,
  PasswordStrength,
  ValidateAlphanumeric,
  ValidateLength,
  ValidateMobile,
  GeneratePassword,
  IsExistsOne,
  UpdateMany,
  InsertMany,
} = require('./base.controller');
const {
  Handle500Error,
  Handle200Response,
  Handle400Error,
  buildSessionInfo,
  Handle200Cookie,
  ClearCookie,
} = require('../helpers');
const {
  token_expiry_limit,
  secret,
  otp_expiry_minutes,
} = require('../config/env');
const {SALT_ROUNDS} = require('../utils/constants');
const env = require('../config/env');

module.exports = {
  /**
   * Sign Up
   * @param {*} req
   * @param {*} res
   * @param {*} next
   * @returns API response
   */
  SignUp: async (req, res, next) => {
    try {
      const {
        first_name = '',
        last_name = '',
        email = '',
        phone_number = '',
        country_code = '',
        country_iso = '',
        otp = '',
        password = '',
        account_type = 'user',
      } = req.body;
      const user_agent = req.headers['user-agent'];
      const ip_address =
        req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.ip;

      let validateError = null;

      if (
        !ValidateAlphanumeric(first_name.trim()) ||
        !ValidateLength(first_name.trim()) ||
        !ValidateAlphanumeric(last_name.trim()) ||
        !ValidateLength(last_name.trim())
      ) {
        validateError =
          'Please enter a valid first name & last name without any special character and less than 25 characters.';
      }

      if (!ValidateEmail(email))
        validateError = 'Please enter a valid email id i.e abc@domain.com';
      else if (!ValidateMobile(phone_number.trim()))
        validateError =
          'Please enter a valid phone number without ISD code i.e 990xxxxx05.';

      if (validateError) return Handle400Error(res, validateError);

      let isUserExists = await IsExistsOne({
        model: User,
        where: {email: email},
      });

      if (isUserExists)
        return Handle400Error(res, 'User already exists with this email!');

      let expiry = new Date();
      expiry.setMinutes(expiry.getMinutes() - otp_expiry_minutes);

      if (otp) {
        let isOtpExists = await IsExists({
          model: Otp,
          where: {
            email: email,
            otp: otp,
            createdAt: {$gt: expiry},
          },
        });
        if (!isOtpExists) return Handle400Error(res, 'Failed to verify OTP.');
        else if (isOtpExists) {
          Delete({
            model: Otp,
            where: {email: email},
          });
        }

        const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

        const userData = {
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          email: email.trim().toLowerCase(),
          phone_number: phone_number.trim(),
          country_code: country_code.trim(),
          country_iso: country_iso.trim(),
          password: password_hash,
          account_type: account_type,
          login_by: 'email',
          is_active: true,
        };

        let inserted_user = await Insert({
          model: User,
          data: userData,
        });

        if (!inserted_user)
          return Handle400Error(res, 'Failed to create user!');

        const refresh_token = GeneratePassword(15);
        const refresh_token_hash = await bcrypt.hash(
          refresh_token,
          SALT_ROUNDS,
        );
        const refresh_token_expiry = moment().add(7, 'days').toDate();
        const access_token = jwt.sign(
          {
            id: inserted_user._id,
            email: inserted_user.email,
            first_name: inserted_user.first_name,
            last_name: inserted_user.last_name,
          },
          secret,
          {
            expiresIn: token_expiry_limit * 60,
          },
        );
        const token_expiry = moment()
          .add(token_expiry_limit, 'minutes')
          .valueOf();

        const device_id = GeneratePassword(10);
        const session_info = buildSessionInfo(ip_address, user_agent);
        const insert = await Insert({
          model: Session,
          data: {
            user: inserted_user._id,
            device_id: device_id,
            refresh_token_hash: refresh_token_hash,
            refresh_token_expiry: refresh_token_expiry,
            ...session_info,
          },
        });
        if (!insert) return Handle400Error(res, 'Failed to create session!');

        const response_data = {
          first_name: inserted_user.first_name,
          last_name: inserted_user.last_name,
          email: inserted_user.email,
          country_code: inserted_user.country_code,
          country_iso: inserted_user.country_iso,
          phone_number: inserted_user.phone_number,
          account_type: inserted_user.account_type,
          profile_image_url: inserted_user.profile_image_url,
          access_token: access_token,
          token_expiry: token_expiry,
          device_id: device_id,
        };
        Handle200Cookie(res, 'refresh_token', refresh_token);
        return Handle200Response(res, response_data);
      }

      // Send OTP logic
      let isOtpExists = await IsExists({
        model: Otp,
        where: {email: email, createdAt: {$gt: expiry}},
      });
      if (isOtpExists)
        return Handle400Error(
          res,
          'Too many OTP requests. Please try after sometime.',
        );

      const otpValue = Math.floor(100000 + Math.random() * 900000);
      if (env === 'PROD') {
        // const otpStatus = await Mail.sendOtp(email, otpValue, first_name);
        // if (!otpStatus)
        //   return Handle400Error(
        //     res,
        //     'Failed to send OTP. Please contact system admin.',
        //   );
      }

      await Insert({
        model: Otp,
        data: {
          email: email,
          otp: otpValue,
        },
      });

      return Handle200Response(res, {otp_sent: true});
    } catch (err) {
      Handle500Error(err, req, res, next);
    }
  },

  /**
   * Login
   * @param {*} req
   * @param {*} res
   * @param {*} next
   * @returns API response
   */
  Login: async (req, res, next) => {
    try {
      const {email = '', password = ''} = req.body;

      const user_agent = req.headers['user-agent'];
      const ip_address =
        req.headers['x-forwarded-for'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.ip;

      let validateError = null;
      if (!ValidateEmail(email))
        validateError = 'Please enter a valid email id i.e abc@domain.com';

      if (validateError) return Handle400Error(res, validateError);

      let isUserExists = await IsExistsOne({
        model: User,
        where: {email: email},
      });

      if (!isUserExists) return Handle400Error(res, "User doesn't exists!");

      let isPasswordCorrect = await bcrypt.compare(
        password,
        isUserExists.password,
      );

      if (!isPasswordCorrect) return Handle400Error(res, 'Incorrect password!');

      let user = {...isUserExists};

      const refresh_token = GeneratePassword(15);
      const refresh_token_hash = await bcrypt.hash(refresh_token, SALT_ROUNDS);
      const refresh_token_expiry = moment().add(7, 'days').toDate();
      const access_token = jwt.sign(
        {
          id: user._id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
        },
        secret,
        {
          expiresIn: token_expiry_limit * 60,
        },
      );
      const token_expiry = moment()
        .add(token_expiry_limit, 'minutes')
        .valueOf();

      const device_id = GeneratePassword(10);
      const session_info = buildSessionInfo(ip_address, user_agent);
      const insert = await Insert({
        model: Session,
        data: {
          user: user._id,
          device_id: device_id,
          refresh_token_hash: refresh_token_hash,
          refresh_token_expiry: refresh_token_expiry,
          ...session_info,
        },
      });
      if (!insert) return Handle400Error(res, 'Failed to create session!');

      const response_data = {
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        country_code: user.country_code,
        country_iso: user.country_iso,
        phone_number: user.phone_number,
        account_type: user.account_type,
        profile_image_url: user.profile_image_url,
        access_token: access_token,
        token_expiry: token_expiry,
        device_id: device_id,
      };
      Handle200Cookie(res, 'refresh_token', refresh_token);
      return Handle200Response(res, response_data);
    } catch (err) {
      Handle500Error(err, req, res, next);
    }
  },

  /**
   * Refresh Token
   * @param {*} req
   * @param {*} res
   * @param {*} next
   * @returns API response
   */
  RefreshToken: async (req, res, next) => {
    try {
      const {device_id = '', email = ''} = req.params;
      const refresh_token = req.cookies.refresh_token;

      if (!refresh_token.trim() || !device_id.trim() || !email.trim())
        return Handle400Error(res, 'Invalid refresh token or device id.');

      const isUserExists = await IsExistsOne({
        model: User,
        where: {email: email},
      });

      if (!isUserExists) return Handle400Error(res, "User doesn't exists!");

      const session = await IsExistsOne({
        model: Session,
        where: {
          device_id: device_id,
          user: isUserExists?._id,
          is_revoked: false,
        },
      });

      if (!session) return Handle400Error(res, 'Session not found or revoked.');

      const is_token_expired = moment().isAfter(
        moment(session.refresh_token_expiry),
      );
      if (is_token_expired)
        return Handle400Error(res, 'Refresh token has expired.');

      const is_valid_refresh_token = await bcrypt.compare(
        refresh_token,
        session.refresh_token_hash,
      );

      if (!is_valid_refresh_token)
        return Handle400Error(res, 'Invalid refresh token.');

      const access_token = jwt.sign(
        {
          id: isUserExists._id,
          email: isUserExists.email,
          first_name: isUserExists.first_name,
          last_name: isUserExists.last_name,
        },
        secret,
        {
          expiresIn: token_expiry_limit * 60,
        },
      );

      const token_expiry = moment()
        .add(token_expiry_limit, 'minutes')
        .valueOf();

      await FindAndUpdate({
        model: Session,
        where: {_id: session._id},
        update: {last_used_at: Date.now()},
      });

      const response_data = {
        access_token: access_token,
        token_expiry: token_expiry,
      };

      return Handle200Response(res, response_data);
    } catch (err) {
      Handle500Error(err, req, res, next);
    }
  },

  /**
   * Logout Token
   * @param {*} req
   * @param {*} res
   * @param {*} next
   * @returns API response
   */
  Logout: async (req, res, next) => {
    try {
      const device_id = req.headers['device-id'];
      const user = req.user;
      const refresh_token = req.cookies.refresh_token;

      if (!device_id || !refresh_token)
        return Handle400Error(res, 'Missing device id or refresh token.');

      const session = await IsExistsOne({
        model: Session,
        where: {
          device_id: device_id,
          user: user._id,
          is_revoked: false,
        },
      });

      if (!session) {
        ClearCookie(res, 'refresh_token');
        return Handle400Error(res, 'Session not found or revoked.');
      }

      const update = await FindAndUpdate({
        model: Session,
        where: {_id: session._id},
        update: {is_revoked: true, last_used_at: Date.now()},
      });

      if (!update) return Handle400Error(res, 'Failed to revoke session.');

      ClearCookie(res, 'refresh_token');
      return Handle200Response(res, true);
    } catch (err) {
      Handle500Error(err, req, res, next);
    }
  },
};
