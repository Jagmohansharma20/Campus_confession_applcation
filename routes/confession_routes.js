import express from 'express';
const router=express.Router();
import Confession from '../models/confession_model.js';


router.get("/counts", async (req, res) => {
  try {

    const confessions = await Confession.find();

    let totalPosts = confessions.length;
    let totalSupport = 0;

    confessions.forEach(conf => {
      totalSupport += conf.reactions.like;
      totalSupport += conf.reactions.funny;
    });

    res.json({
      totalPosts,
      totalSupport
    });

  } catch (err) {
    res.status(500).json({ message: "Stats error" });
  }
});

router.get('/',async(req,res)=>{
    try{
        const confessions=await Confession.find().sort({createdAt:-1});
        res.json(confessions)
    }catch(err){
        res.status(500).json({message:"Error While Fetching",err});
    }
});

router.post("/", async (req, res) => {
    try {
        const confession = new Confession(req.body);
        const savedConfession = await confession.save();  
        res.status(201).json(savedConfession);
    } catch (error) {
        res.status(500).json({ message: "Error creating confession", error });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Confession.findOneAndDelete({
            _id: req.params.id,
            secretcode: req.body.secretcode
        });

        if (!deleted) {
            return res.status(400).json({ message: "Wrong ID or Secret Code" });
        }

        res.json({ message: "Successfully deleted" });

    } catch (err) {
        res.status(500).json({ message: "Error While Deleting" });
    }
});

router.put('/:id',async(req,res)=>{
    try{
        const updated= await Confession.findOneAndUpdate({
            _id:req.params.id,
            secretcode: req.body.secretcode
        },{text:req.body.text},{ new: true });
        res.json(updated);
    }catch(err){
        res.status(500).json({ message: "Error While Editing" });
    }
})

router.get("/user/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;

    const posts = await Confession.find({ userId })
      .sort({ createdAt: -1 });

    if (!posts.length) {
      return res.status(404).json({ message: "No posts found for this user" });
    }

    res.json(posts);

  } catch (error) {
    res.status(500).json({
      message: "Error fetching user posts",
      error: error.message
    });
  }
});
export default router;

router.post("/:id/react", async (req, res) => {
  try {
    const { type } = req.body;   // "like" or "funny"

    if (!["like", "funny"].includes(type)) {
      return res.status(400).json({ message: "Invalid reaction type" });
    }

    const updated = await Confession.findByIdAndUpdate(
      req.params.id,
      { $inc: { [`reactions.${type}`]: 1 } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Confession not found" });
    }

    res.json(updated);

  } catch (err) {
    res.status(500).json({ message: "Reaction failed", error: err.message });
  }
});

router.post("/:id/comment", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ message: "Comment required" });
    }

    const updated = await Confession.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: text } },
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ message: "Comment failed" });
  }
});