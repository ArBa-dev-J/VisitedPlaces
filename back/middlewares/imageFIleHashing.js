import fs from "fs/promises";

import sha256 from "sha256";

const imageHashing = async (req, res, next) => {
  try {
    let files = new Array();
    let fileNames = new Array();

    // new image obj upload length

    const objLength = req?.files?.length;

    // existing encoded images

    let existingEncodedImgNames = req?.existingEncodedImagenames;


    const isExistingEncodedImageNamesUndefined = () => {
      return existingEncodedImgNames?.every(
        (item) => item === undefined || item === "undefined",
      );
    };

    const hasNestedArrays = (existingEncodedImagenames) => {
      return existingEncodedImagenames?.some(
        (item) =>
          Array.isArray(item) || (Array.isArray(item) && hasNestedArrays(item)),
      );
    };

    if (!isExistingEncodedImageNamesUndefined()) {
      if (hasNestedArrays(existingEncodedImgNames)) {
        existingEncodedImgNames = existingEncodedImgNames.flat(Infinity);
      }
    } else existingEncodedImgNames = [];

    const existingEncodedImgNamesLength = existingEncodedImgNames?.length;

    // combining logic

    const combinedOrNot = () => {
      if (objLength > 0 && existingEncodedImgNamesLength > 0) {
        return {
          length: objLength + existingEncodedImgNamesLength,
          filePath: req.files
            .map((file) => file.path)
            .concat(existingEncodedImgNames),
        };
      } else if (existingEncodedImgNamesLength > 0) {
        return {
          length: existingEncodedImgNamesLength,
          filePath: existingEncodedImgNames, 
        };
      } else if (objLength > 0) { 
        return {
          length: objLength,
          filePath: req.files.map((file) => file.path),
        };
      } else return 0;
    };

    console.log(combinedOrNot());

    if (combinedOrNot().length > 0) {
      // read each file obj seperatly
      for (let i = 0; i < combinedOrNot().length; i++) {
        files.push(await fs.readFile(combinedOrNot().filePath[i]));
        fileNames.push(combinedOrNot().filePath[i]);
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
