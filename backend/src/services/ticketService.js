const { sequelize, MaintenanceTicket, Asset, User } = require('../models');

class TicketService {
  async getTickets(page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    
    const { count, rows } = await MaintenanceTicket.findAndCountAll({
      include: [
        { model: Asset, as: 'asset', attributes: ['name'] },
        { model: User, as: 'reporter', attributes: ['username'] },
        { model: User, as: 'assignee', attributes: ['username'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    const formattedTickets = rows.map(t => {
      const json = t.toJSON();
      return {
        ...json,
        asset_name: json.asset ? json.asset.name : null,
        reporter: json.reporter ? json.reporter.username : null,
        assignee: json.assignee ? json.assignee.username : null,
        asset: undefined,
        // Keep them undefined so we don't send duplicate structures
      };
    });

    return {
      tickets: formattedTickets,
      meta: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  async createTicket({ asset_id, ticket_type, priority, description, image_url, created_by }) {
    const t = await sequelize.transaction();
    try {
      const ticket = await MaintenanceTicket.create({
        asset_id,
        created_by: created_by || 1,
        ticket_type: ticket_type || 'BREAKDOWN',
        priority: priority || 'MEDIUM',
        status: 'OPEN',
        description,
        image_url
      }, { transaction: t });

      if (ticket.ticket_type === 'BREAKDOWN') {
        await Asset.update(
          { status: 'ERROR' },
          { where: { id: asset_id }, transaction: t }
        );
      }

      await t.commit();
      return ticket.id;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async resolveTicket(ticketId, { resolution_note, status }) {
    const t = await sequelize.transaction();
    try {
      const ticket = await MaintenanceTicket.findByPk(ticketId, { transaction: t });
      if (!ticket) {
        throw new Error('Ticket not found');
      }

      await ticket.update({
        status: status || 'RESOLVED',
        resolution_note,
        resolved_at: new Date()
      }, { transaction: t });

      // Update asset status back to RUNNING
      await Asset.update(
        { status: 'RUNNING' },
        { where: { id: ticket.asset_id }, transaction: t }
      );

      await t.commit();
      return true;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }
}

module.exports = new TicketService();
