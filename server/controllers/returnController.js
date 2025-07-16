// controllers/returnController.js
const Return = require('../models/return');
const axios = require('axios');

exports.getReturns = async (req, res) => {
  try {
    const data = await Return.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.assignSuggestionAndUpdate = async (req, res) => {
  try {
    const returnId = req.params.id;
    const returnData = await Return.findById(returnId);
    if (!returnData) return res.status(404).json({ message: 'Return not found' });

    // Assuming first image is enough for prediction
    const rawImageId = returnData.imageIds[0];
    const imageUrl = `http://localhost:5000/api/returns/image/${rawImageId}`;



    // Send to ML model
    let mlResponse;
        try {
          mlResponse = await axios.post('http://localhost:8000/predict', {
            imageUrl, // just this
            product: returnData.product.name
          });
        } catch (err) {
          console.error("ML call failed:", err.response?.data || err.message);
          return res.status(500).json({ message: "ML Model Error", error: err.message });
        }


    const suggestion = mlResponse.data?.suggestion || 'not assigned';

    // Update DB with suggestion and mark as 'inspected'
    returnData.suggestion = suggestion;
    returnData.status = 'inspected';

    await returnData.save();

    res.json({ message: 'Suggestion assigned', suggestion });
  } catch (err) {
    console.error('ML assignment error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};
// PUT /api/returns/:id/accept
exports.acceptSuggestion = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await Return.findByIdAndUpdate(
      id,
      { status: "assigned" }, // accept means now it's assigned
      { new: true }
    );

    res.json({ message: "Suggestion accepted", data: updated });
  } catch (err) {
    console.error("Accept Suggestion Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};
// PUT /api/returns/:id/rewrite
exports.rewriteSuggestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { newSuggestion } = req.body;

    const updated = await Return.findByIdAndUpdate(
      id,
      {
        suggestion: newSuggestion,
        status: "assigned", // suggestion changed and now accepted as assigned
      },
      { new: true }
    );

    res.json({ message: "Suggestion rewritten", data: updated });
  } catch (err) {
    console.error("Rewrite Suggestion Error:", err);
    res.status(500).json({ message: "Server Error" });
  }
};


