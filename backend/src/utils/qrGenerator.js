const QRCode = require('qrcode');

const generateQR = async (url, options = {}) => {
  const defaults = {
    type: 'svg',
    width: 300,
    margin: 2,
    color: { dark: '#0f172a', light: '#ffffff' },
    ...options,
  };

  if (defaults.type === 'svg') {
    return QRCode.toString(url, { ...defaults, type: 'svg' });
  }
  return QRCode.toDataURL(url, defaults);
};

module.exports = { generateQR };
