function detect(err) {
  const data = err?.response?.data || {};
  const body = typeof data === 'string' ? data : JSON.stringify(data);
  const flat = {
    siteKey: data.captcha_sitekey || data.captcha_key || null,
    rqdata: data.captcha_rqdata || null,
    rqtoken: data.captcha_rqtoken || null,
    service: data.captcha_service || guessService(data),
    imageUrl: data.captcha_image || data.image_url || null,
    audioUrl: data.captcha_audio || null,
    raw: data,
  };
  const isCaptcha = !!(flat.siteKey || flat.rqdata || flat.imageUrl || /captcha/i.test(body));
  return { isCaptcha, ...flat };
}

function guessService(data) {
  if (data.captcha_sitekey?.startsWith('a9b5fb07')) return 'hcaptcha';
  if (data.captcha_sitekey?.startsWith('6L')) return 'recaptcha';
  return 'unknown';
}

module.exports = { detect, guessService };
