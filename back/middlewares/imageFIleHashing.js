import fs from "fs/promises";

import sha256 from "sha256";

const imageHashing = async (req, res, next) => {
  try {
    let files = new Array();
    let fileNames = new Array();

    // new image obj upload length

    const objLength = req?.files?.length;

    // existing encoded images

    const existingEncodedImgNames = req?.existingEncodedImagenames ;
    const existingEncodedImgNamesLength = existingEncodedImgNames?.length;

    // combining logic

    const combinedOrNot = () => {
      if(objLength > 0 && existingEncodedImgNamesLength > 0){
         return objLength + existingEncodedImgNamesLength;
      } else if(existingEncodedImgNamesLength > 0){
        return existingEncodedImgNamesLength;
      } else if(objLength > 0){
        return objLength
      } else return 0;
    };

    if (combinedOrNot() > 0) {
      
      // read each file obj seperatly
      for (let i = 0; i < combinedOrNot(); i++) {
        files.push(await fs.readFile(req.files[i].path));
        fileNames.push(req.files[i].path);
      }
    }

    // hash and send images data arrays
    files ? (req.hashedImage = files.map((file) => sha256(file))) : null;
    fileNames ? (req.filename = fileNames) : null;

    next();
  } catch (err) {
    res.status(500).json({
      status: "fail",
      message: `${err}`,
    });
  }
};

export default imageHashing;
