const existingEncodedImgNames = (req, res, next) => {
  try {
    const existingEncodedImgNames = new Array();

    existingEncodedImgNames.push(req?.body?.image);

    req.existingEncodedImagenames = existingEncodedImgNames;

    next();
  } catch (error) {
    res.status(500).json({
      status: "fail",
      message: `${err}`,
    });
  }
};

export default existingEncodedImgNames;
