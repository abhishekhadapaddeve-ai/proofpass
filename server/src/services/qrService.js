import QRCode from 'qrcode';
export default (id) => QRCode.toDataURL(`${process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 4000}`}/api/verify/${id}`);
