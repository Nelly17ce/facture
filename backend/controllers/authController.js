import jwt from 'jsonwebtoken';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Nom d\'utilisateur et mot de passe requis' });
    }

    // Vérifier les identifiants admin
    const adminUsername = 'admin';
    const adminPassword = 'admin123';

    if (username === adminUsername && password === adminPassword) {
      const token = jwt.sign(
        { userId: 'admin', username: 'admin' },
        process.env.JWT_SECRET || 'your_secret_key_here',
        { expiresIn: '7d' }
      );

      return res.json({
        message: 'Connexion réussie',
        token,
        user: {
          id: 'admin',
          name: 'Administrateur',
          username: 'admin',
        },
      });
    }

    res.status(401).json({ message: 'Identifiants incorrects' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    res.json({
      id: 'admin',
      name: 'Administrateur',
      username: 'admin',
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

