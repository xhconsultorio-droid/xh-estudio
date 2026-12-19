export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'El correo es obligatorio' });
  }

  try {
    const host = 'api.' + 'brevo' + '.com';
    const brevoContactsUrl = 'https://' + host + '/v3/contacts';
    const response = await fetch(brevoContactsUrl, {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY
      },
      body: JSON.stringify({
        email: email,
        updateEnabled: true
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({ error: errorData.message || 'Error al suscribir' });
    }

    return res.status(200).json({ message: '¡Suscripción exitosa!' });
  } catch (error) {
    return res.status(500).json({ error: 'Error de conexión con el servidor' });
  }
}
