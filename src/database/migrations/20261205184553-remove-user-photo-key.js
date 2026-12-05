
// =====================================================================================
// Imports

const { QueryTypes } = require('sequelize');

// =====================================================================================
// Migration

module.exports = {

  async up(queryInterface) {

    // Verify Existing Photo References

    const users = await queryInterface.sequelize.query(`
            SELECT COUNT(*) AS total
            FROM users
            WHERE foto_key IS NOT NULL
        `, {
      type: QueryTypes.SELECT
    });

    if (Number(users[0].total) > 0) {

      throw new Error(
        'Não é possível remover a coluna sem descartar referências de fotografias.'
      );

    }

    // Remove User Photo Column

    await queryInterface.sequelize.query(`
            ALTER TABLE users
            DROP COLUMN foto_key
        `);

  },

  async down(queryInterface) {

    // Restore User Photo Column

    await queryInterface.sequelize.query(`
            ALTER TABLE users
            ADD COLUMN foto_key VARCHAR(255) NULL
        `);

  }

};
