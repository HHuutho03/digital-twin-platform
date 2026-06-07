const ticketService = require('../services/ticketService');

exports.getTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const { tickets, meta } = await ticketService.getTickets(page, limit);
    res.json({
      success: true,
      data: tickets,
      meta
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

exports.createTicket = async (req, res) => {
  const { asset_id, ticket_type, priority, description, image_url, created_by } = req.body;
  try {
    const ticketId = await ticketService.createTicket({
      asset_id,
      ticket_type,
      priority,
      description,
      image_url,
      created_by
    });
    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: { ticketId }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

exports.resolveTicket = async (req, res) => {
  const { ticketId } = req.params;
  const { resolution_note, status } = req.body;
  try {
    await ticketService.resolveTicket(ticketId, { resolution_note, status });
    res.json({
      success: true,
      message: 'Ticket status updated successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};
