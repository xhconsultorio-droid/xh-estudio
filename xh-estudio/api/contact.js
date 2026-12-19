export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { nombre, contacto, mensaje } = req.body;
  if (!mensaje) {
    return res.status(400).json({ error: 'El mensaje es obligatorio' });
  }

  try {
   const host = 'api.' + 'brevo' + '.com';
    const brevoEmailUrl = 'https://' + host + '/v3/smtp/email';
    const response = await fetch(brevoEmailUrl, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY
      },
      body: JSON.stringify({
        sender: { name: 'Web XH 律师事务所', email: 'xhconsultorio@gmail.com' },
        to: [{ email: 'xhconsultorio@gmail.com', name: 'XH 律师事务所' }],
        subject: `Nueva consulta web de: ${nombre || 'Cliente'}`,
        htmlContent: `
          <h3>Nueva consulta desde la web</h3>
          <p><strong>Nombre:</strong> ${nombre || 'No indicado'}</p>
          <p><strong>Contacto (Tel/WeChat/Email):</strong> ${contacto || 'No indicado'}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${mensaje}</p>
        `
      })
    });

    if (response.ok) {
      return res.status(200).json({ success: true });
    } else {
      const errorData = await response.json();
      return res.status(400).json({ error: errorData.message || 'Error al enviar correo' });
    }
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
