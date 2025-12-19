import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config();

// Secret key and IV
const secretKey = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

// Encrypt function
function encrypt(text) {
	const iv = crypto.randomBytes(16);
	const cipher = crypto.createCipheriv('aes-256-cbc', secretKey, iv);
	let encrypted = cipher.update(text, 'utf8', 'hex');
	encrypted += cipher.final('hex');
	return {
		iv: iv.toString('hex'),
		encryptedData: encrypted,
	};
}

// Decrypt function
function decrypt(encryptedData, ivHex) {
	const decipher = crypto.createDecipheriv('aes-256-cbc', secretKey, Buffer.from(ivHex, 'hex'));
	let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
	decrypted += decipher.final('utf8');
	return decrypted;
}

export default { encrypt, decrypt };
