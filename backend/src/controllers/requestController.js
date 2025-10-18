const requestService = require('../services/requestService');

async function createRequest(req, res, next) {
  try {
    const newRequest = await requestService.create(req.user.id, req.body);
    res.status(201).json(newRequest);
  } catch (error) {
    next(error);
  }
}

async function getAllRequests(req, res, next) {
  try {
    // The service layer will handle filtering based on user role
    const requests = await requestService.findAll(req.user, req.query);
    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
}

async function getRequestById(req, res, next) {
  try {
    const request = await requestService.findById(req.user, req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found or access denied' });
    }
    res.status(200).json(request);
  } catch (error) {
    next(error);
  }
}

async function approveRequest(req, res, next) {
  try {
    const { approveItems, note } = req.body;
    const updatedRequest = await requestService.approve(req.params.id, req.user.id, approveItems, note);
    res.status(200).json(updatedRequest);
  } catch (error) {
    if(error.message.includes('not in pending state')){
        return res.status(400).json({message: error.message});
    }
    next(error);
  }
}

async function declineRequest(req, res, next) {
  try {
    const { note } = req.body;
    const updatedRequest = await requestService.decline(req.params.id, req.user.id, note);
    res.status(200).json(updatedRequest);
  } catch (error) {
    if(error.message.includes('not in pending state')){
        return res.status(400).json({message: error.message});
    }
    next(error);
  }
}

async function issueRequest(req, res, next) {
  try {
    const { issueItems, note } = req.body;
    const updatedRequest = await requestService.issue(req.params.id, req.user.id, issueItems, note);
    res.status(200).json(updatedRequest);
  } catch (error) {
    if(error.message.includes('not in approved state') || error.message.includes('exceeds available stock')){
        return res.status(400).json({message: error.message});
    }
    next(error);
  }
}

async function returnRequest(req, res, next) {
  try {
    const { returnItems, note } = req.body;
    const updatedRequest = await requestService.returnItems(req.params.id, req.user.id, returnItems, note);
    res.status(200).json(updatedRequest);
  } catch (error) {
    if(error.message.includes('not in issued state')){
        return res.status(400).json({message: error.message});
    }
    next(error);
  }
}

module.exports = {
  createRequest,
  getAllRequests,
  getRequestById,
  approveRequest,
  declineRequest,
  issueRequest,
  returnRequest,
};
