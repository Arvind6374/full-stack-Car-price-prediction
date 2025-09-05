export default function handler(req, res) {
  // This is a proxy to handle CORS issues during development
  // In production, you would set up proper CORS on your backend
  res.status(200).json({ message: 'Proxy endpoint' });
}