// Imports
const { Op } = require('sequelize');

const CompanyMembership = require('../../models/CompanyMembership');
const User = require('../../models/User');
const ClinicalProfile = require('../../models/ClinicalProfile');

const isClinicalProfileComplete = require(
    '../../utils/isClinicalProfileComplete'
);

// =====================================================================================

// Main Function
async function listCompanyEmployeesService(companyId, search = '') {
    const userWhere = {};

    if (search) {
        userWhere[Op.or] = [
            {
                nome: {
                    [Op.like]: `%${search}%`
                }
            },
            {
                sobrenome: {
                    [Op.like]: `%${search}%`
                }
            }
        ];
    }

    const memberships = await CompanyMembership.findAll({
        where: {
            company_id: companyId
        },
        attributes: [
            'id',
            'cargo',
            'role',
            'status'
        ],
        include: [{
            model: User,
            as: 'user',
            attributes: [
                'id',
                'nome',
                'sobrenome',
                'email',
                'status'
            ],
            where: userWhere,
            required: true
        }],
        order: [['id', 'ASC']]
    });

    // Active Employee IDs

    const employeeIds = memberships
        .filter(membership =>
            membership.role === 'employee' &&
            membership.status === 'active'
        )
        .map(membership => membership.user.id);

    // Clinical Profiles

    const profiles = employeeIds.length > 0
        ? await ClinicalProfile.findAll({
            where: {
                user_id: {
                    [Op.in]: employeeIds
                }
            },
            attributes: [
                'user_id',
                'alergias',
                'medicamentos',
                'doencas',
                'cirurgias',
                'contato_emergencia_nome',
                'contato_emergencia_telefone'
            ]
        })
        : [];

    // Clinical Profile Map

    const profilesByUserId = new Map(
        profiles.map(profile => [
            profile.user_id,
            profile
        ])
    );

    // Response Mapping

    return memberships.map(membership => {

        let clinicalStatus = null;

        if (
            membership.role === 'employee' &&
            membership.status === 'active'
        ) {
            const profile = profilesByUserId.get(
                membership.user.id
            );

            if (!profile) {
                clinicalStatus = 'pending';
            } else if (isClinicalProfileComplete(profile)) {
                clinicalStatus = 'completed';
            } else {
                clinicalStatus = 'in_progress';
            }
        }

        return {
            membership_id: membership.id,
            cargo: membership.cargo,
            role: membership.role,
            membership_status: membership.status,
            clinical_status: clinicalStatus,

            user: {
                id: membership.user.id,
                nome: membership.user.nome,
                sobrenome: membership.user.sobrenome,
                email: membership.user.email,
                status: membership.user.status
            }
        };
    });
}

// =====================================================================================

// Export
module.exports = listCompanyEmployeesService;