// =====================================================================================
// Migration

module.exports = {

  async up(queryInterface, Sequelize) {

    await queryInterface.changeColumn(
      'clinical_profiles',
      'tipo_sanguineo',
      {
        type: Sequelize.STRING(10),
        allowNull: true
      }
    );

  },

  async down(queryInterface, Sequelize) {

    const [profiles] = await queryInterface.sequelize.query(`
            SELECT COUNT(*) AS total
            FROM clinical_profiles
            WHERE CHAR_LENGTH(tipo_sanguineo) > 3
        `);

    if (Number(profiles[0].total) > 0) {

      throw new Error(
        'Não é possível reduzir a coluna sem perda de dados.'
      );

    }

    await queryInterface.changeColumn(
      'clinical_profiles',
      'tipo_sanguineo',
      {
        type: Sequelize.STRING(3),
        allowNull: true
      }
    );

  }

};