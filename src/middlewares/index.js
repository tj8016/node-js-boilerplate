const jwt = require('jsonwebtoken');
const {env} = require('../config');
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
} = require('../controllers/base.controller');
const {
  Handle500Error,
  Handle200Response,
  Handle400Error,
  Handle401Error,
} = require('../helpers');
const {User, Token} = require('../models');

const VerifyToken = (req, res, next) => {
  try {
    if (typeof req.headers.authorization !== 'undefined') {
      const tokenData = req.headers.authorization.split(' ')[1].split('||');
      let token = tokenData[0];
      let device = tokenData[1];
      jwt.verify(token, env.secret, async (err, user) => {
        if (err) return Handle401Error(res);

        let isUserExists = await IsExistsOne({
          model: User,
          where: {_id: user.id},
        });
        if (!isUserExists) return Handle401Error(res);

        const isTokenExists = await IsExists({
          model: Token,
          where: {user: user.id, access_token: token, device: device},
        });
        if (!isTokenExists) return Handle401Error(res);
        isUserExists = {...isUserExists};
        req.user = isUserExists;
        next();
      });
    } else return Handle401Error(res);
  } catch (err) {
    return Handle500Error(res, req, err);
  }
};

/*const VerifySocketToken = (token, next) => {
  try {
    jwt.verify(token, Config.secret, async (err, user) => {
      if (err) return UnauthorizedError(res);
      const isUserExists = await FindAndUpdate({
        model: User,
        where: { _id: user.id, access_token: token },
        update: { $set: { last_seen: Date.now() } },
      });
      if (!isUserExists) return UnauthorizedError(res);
      next();
    });
  } catch (err) {
    HandleServerError(res, req, err);
  }
};*/

exports.VerifyToken = VerifyToken;
//exports.VerifySocketToken = VerifySocketToken;
