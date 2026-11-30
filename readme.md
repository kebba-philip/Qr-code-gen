# QR Code Generator

A small interactive Node.js command-line tool that turns text or a URL into a
PNG QR code.

## Requirements

- Node.js 20.17 or newer

## Run

Install dependencies, then start the prompt:

```sh
npm install
npm start
```

Enter the text or URL to encode and the destination PNG filename. The default
filename is `qr-code.png`. If the destination already exists, the program asks
before overwriting it. The default output file is excluded from Git.

## Tests

```sh
npm test
```