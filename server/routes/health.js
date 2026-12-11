import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "The Devil's Advocate server is running.",
  });
});

export default router;
