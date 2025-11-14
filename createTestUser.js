import { sequelize } from './db.js';
import { User } from './models/User.js';

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await User.create({ email: 'testuser@example.com', isPremium: false });
    console.log('✅ Test user created');
    process.exit();
  } catch (err) {
    console.error(err);
  }
})();
