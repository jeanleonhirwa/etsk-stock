const itemService = require('../services/itemService');

async function getAllItems(req, res, next) {
  try {
    const items = await itemService.findAll(req.query);
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
}

async function getItemById(req, res, next) {
  try {
    const item = await itemService.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json(item);
  } catch (error) {
    next(error);
  }
}

async function createItem(req, res, next) {
  try {
    const newItem = await itemService.create(req.body);
    res.status(201).json(newItem);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Item with this SKU already exists.' });
    }
    next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const updatedItem = await itemService.update(req.params.id, req.body);
    if (!updatedItem) {
        return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json(updatedItem);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Item with this SKU already exists.' });
    }
    next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    const result = await itemService.remove(req.params.id);
    if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Item not found' });
    }
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};
