import inquirer from 'inquirer';
import qr from 'qr-image';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function generateQrCode(text, outputPath) {
  if (typeof text !== 'string' || text.trim().length === 0) {
    throw new TypeError('Text to encode must not be empty.');
  }

  if (typeof outputPath !== 'string' || outputPath.trim().length === 0) {
    throw new TypeError('An output file path is required.');
  }

  const destination = resolve(outputPath);
  if (extname(destination).toLowerCase() !== '.png') {
    throw new TypeError('The output file must use the .png extension.');
  }

  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, qr.imageSync(text, { type: 'png' }));
  return destination;
}

async function fileExists(filePath) {
  try {
    await access(filePath, constants.F_OK);
    return true;
  } catch (error) {
    if (error.code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

async function main() {
  const { text, outputName } = await inquirer.prompt([
    {
      type: 'input',
      name: 'text',
      message: 'Text or URL to encode',
      validate: (value) =>
        value.trim().length > 0 || 'Enter some text or a URL.',
    },
    {
      type: 'input',
      name: 'outputName',
      message: 'PNG file to create',
      default: 'qr-code.png',
      validate: (value) =>
        (value.trim().length > 0 && extname(value).toLowerCase() === '.png') ||
        'Enter a file name ending in .png.',
    },
  ]);
  const destination = resolve(outputName);

  if (await fileExists(destination)) {
    const { overwrite } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'overwrite',
        message: `${destination} already exists. Overwrite it?`,
        default: false,
      },
    ]);

    if (!overwrite) {
      console.log('QR code generation cancelled.');
      return;
    }
  }

  const savedPath = await generateQrCode(text, destination);
  console.log(`QR code saved to ${savedPath}`);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error) => {
    console.error(`Unable to generate QR code: ${error.message}`);
    process.exitCode = 1;
  });
}