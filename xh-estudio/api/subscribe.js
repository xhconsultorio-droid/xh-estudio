export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'El correo es obligatorio' });
  }

  const host = 'api.' + 'brevo' + '.com';
  const headers = {
    'accept': 'application/json',
    'content-type': 'application/json',
    'api-key': process.env.BREVO_API_KEY
  };

  try {
    // 1. Guardar contacto en Brevo
    const contactRes = await fetch('https://' + host + '/v3/contacts', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        email: email,
        listIds:[2] ,
        updateEnabled: true
      })
    });

    if (!contactRes.ok) {
      const errorData = await contactRes.json();
      return res.status(400).json({ error: errorData.message || 'Error en Brevo' });
    }

    // 2. Enviar correo de bienvenida al suscriptor
    await fetch('https://' + host + '/v3/smtp/email', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        sender: { name: 'XH 律师事务所', email: 'xhconsultorio@gmail.com' },
        to: [{ email: email }],
        subject: '感谢关注 XH 律师事务所 / ¡Gracias por suscribirte!',
        htmlContent: `
          <h3>感谢您关注 XH 律师事务所！</h3>
          <hr>
          <h3>¡Gracias por suscribirte a XH 律师事务所!</h3>
          <p>A partir de ahora recibirás nuestras últimas novedades legales, impositivas y migratorias en Argentina.</p>
          <p><strong>Dirección:</strong> Tucumán 1427, Piso 3, CABA | <strong>Tel:</strong> +54 9 11 3156-1248</p>
        `
      })
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
