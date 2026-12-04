// Imports
const Invitation = require('../../models/Invitation');

// =====================================================================================

// Main Function
async function listCompanyInvitationsService(companyId) {

    const invitations = await Invitation.findAll({
        where: {
            company_id: companyId
        },
        attributes: [
            'id',
            'email',
            'cargo',
            'status',
            'expires_at',
            'accepted_at'
        ],
        order: [['id', 'DESC']]
    });

    const now = new Date();

    return invitations.map(invitation => ({

        id: invitation.id,
        email: invitation.email,
        cargo: invitation.cargo,

        status:
            invitation.status === 'pending' &&
                new Date(invitation.expires_at) <= now
                ? 'expired'
                : invitation.status,

        expires_at: invitation.expires_at,
        accepted_at: invitation.accepted_at

    }));
}

// =====================================================================================

// Export
module.exports = listCompanyInvitationsService;