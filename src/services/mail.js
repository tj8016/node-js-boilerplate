const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const {mail, host_url} = require('../config/env');

const transport = nodemailer.createTransport({
  host: mail.host,
  port: mail.port,
  debug: true,
  secure: true,
  auth: {
    user: mail.auth.user,
    pass: mail.auth.password,
  },
});

module.exports = {
  sendPassword: async (to, password, first_name, last_name) => {
    /*
     * To can be email address as string or an array of mail address.
     * ['admin@ditinex.com','test@ditinex.com']
     */
    try {
      const option = {
        from: 'LUXE DEFENCE GROUP <' + mail.auth.user + '>',
        to: to,
        subject: 'Your Account Password',
        html: prepareHtmlTemplate('password.html', {
          email: to,
          password: password,
          first_name: first_name,
          last_name: last_name,
        }),
      };
      const info = await transport.sendMail(option);
      return true;
    } catch (e) {
      console.log(e);
      return false;
    }
  },

  contactUs: async (to, name, email, message) => {
    /*
     * To can be email address as string or an array of mail address.
     * ['admin@ditinex.com','test@ditinex.com']
     */
    try {
      const option = {
        from: 'LUXE DEFENCE GROUP <' + mail.auth.user + '>',
        to: to,
        subject: 'Enquiry',
        html: prepareHtmlTemplate('contact-us.html', {
          email: email,
          name: name,
          message: message,
        }),
      };
      const info = await transport.sendMail(option);
      return true;
    } catch (e) {
      console.log(e);
      return false;
    }
  },
};

const prepareHtmlTemplate = (file, data) => {
  data = {
    ...data,
    footer_company:
      '© ' +
      new Date().getFullYear() +
      ' Luxe Defence Group. All rights reserved.',
    logo: host_url + '/images/logo.png',
    footer_insta: host_url + '/mail-templates/images/image-3.png',
    footer_unsubscribe: '',
    footer_privacy: '',
  };
  const templatePath = path.resolve(
    process.cwd(),
    'public/mail-templates/' + file,
  );
  let template = null;
  try {
    let content = fs.readFileSync(templatePath, 'utf8');
    let toReplace = content.match(/\{\{(.*?)\}\}/g);
    template = content;
    toReplace.forEach(match => {
      variable = match.replace(/[\{} ]/g, '');
      let regex = new RegExp(match, 'g');
      template = template.replace(regex, data[variable]);
    });
    //console.log(template);
    return template;
  } catch (e) {
    console.log(e);
    return false;
  }
};
