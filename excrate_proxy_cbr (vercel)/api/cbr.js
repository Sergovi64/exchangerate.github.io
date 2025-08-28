const https = require('https');

module.exports = async (req, res) => {
  const url = 'https://www.cbr.ru/scripts/XML_daily.asp';

  https.get(url, (resp) => {
    let data = '';
    resp.on('data', (chunk) => { data += chunk; });
    resp.on('end', () => {
      // Отправляем XML-данные с CORS-заголовком
      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.status(200).send(data);
    });
  }).on("error", (err) => {
    res.status(500).send("Ошибка загрузки данных ЦБ РФ: " + err.message);
  });
};