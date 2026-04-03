export const parseCookies = (req, res, next) => {
  const cookieHeader = req.headers.cookie;
  const cookies = {};

  if (cookieHeader) {
    const pairs = cookieHeader.split(';');

    for (const pair of pairs) {
      const separatorIndex = pair.indexOf('=');

      if (separatorIndex === -1) {
        continue;
      }

      const key = decodeURIComponent(pair.slice(0, separatorIndex).trim());
      const value = decodeURIComponent(pair.slice(separatorIndex + 1).trim());
      cookies[key] = value;
    }
  }

  req.cookies = cookies;
  next();
};
