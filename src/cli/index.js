#!/usr/bin/env node

const yargs = require('yargs');
const { hideBin } = require('yargs/helpers');
const chalk = require('chalk');
const path = require('path');
const { convert } = require('../index');
const logger = require('../utils/logger');

async function main() {
  const parser = yargs(hideBin(process.argv))
    .scriptName('js-to-doc')
    .usage(chalk.bold('js-to-doc - Convert JavaScript output to PDF or DOCX'))
    .command('$0 <input>', 'Execute a .js file and convert output to PDF/DOCX', (yargs) => {
      yargs.positional('input', {
        describe: 'Path to the .js file to execute',
        type: 'string',
      });
    })
    .option('format', {
      alias: 'f',
      describe: 'Output format',
      choices: ['pdf', 'docx'],
      default: 'pdf',
    })
    .option('output', {
      alias: 'o',
      describe: 'Output directory',
      type: 'string',
      default: process.cwd(),
    })
    .option('verbose', {
      alias: 'v',
      describe: 'Verbose output',
      type: 'boolean',
      default: false,
    })
    .epilogue('For more information, visit: https://github.com/JDULATE/JavaScript-Output-to-PDF-DOCX-Converter')
    .example('$0 script.js -f pdf', 'Convert script.js output to PDF')
    .example('$0 script.js -f docx -o ./output', 'Convert to DOCX in ./output directory')
    .wrap(100)
    .help()
    .alias('h', 'help')
    .version('1.0.0')
    .alias('V', 'version')
    .strict();

  const argv = parser.argv;

  process.env.LOG_LEVEL = argv.verbose ? 'debug' : 'info';

  console.log(chalk.cyan('Executing JavaScript file...'));

  try {
    const result = await convert(argv.input, argv.format, argv.output);

    if (result.success) {
      console.log(chalk.green('\n✓ Conversion completed successfully'));
      console.log(chalk.white(`  Output: ${result.outputPath}`));
      console.log(chalk.white(`  Format: ${result.format}`));
      console.log(chalk.white(`  Time:   ${result.elapsed}s`));

      if (result.hasErrors) {
        console.log(chalk.yellow(`\n⚠ Script produced errors:`));
        result.errors.forEach(e => console.log(chalk.yellow(`    ${e}`)));
      }
    } else {
      console.log(chalk.red('\n✗ Conversion failed'));
      console.log(chalk.white(`  Error: ${result.error}`));
      console.log(chalk.white(`  Time:  ${result.elapsed}s`));
      process.exit(1);
    }
  } catch (err) {
    logger.error(`Unexpected error: ${err.message}`);
    console.log(chalk.red(`\n✗ Unexpected error: ${err.message}`));
    process.exit(1);
  }
}

main();