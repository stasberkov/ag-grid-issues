const fs = require('fs');
const path = require('path');

// Configuration
const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'EEK', 'SEK', 'NOK', 'DKK'];

// Counter for sequential account numbers
let accountCounter = 59;

/**
 * Generate a random integer between min and max (inclusive)
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Generate a sequential account identifier
 */
function generateAccountId() {
    return `acc${accountCounter++}`;
}

/**
 * Generate a random currency code
 */
function generateCurrency() {
    return CURRENCIES[randomInt(0, CURRENCIES.length - 1)];
}

/**
 * Generate a random balance (between 1000 and 100,000,000)
 */
function generateBalance() {
    return randomInt(1000, 100000000);
}

/**
 * Generate P&L based on balance (typically 5-15% of balance)
 */
function generatePL(balance) {
    const percentage = Math.random() * 0.1 + 0.05; // 5-15%
    const pl = Math.floor(balance * percentage);
    // Sometimes make it negative (loss)
    return Math.random() > 0.3 ? pl : -pl;
}

/**
 * Generate children records for an account
 */
function generateChildren(parentCurrency, totalBalance) {
    const childrenCount = randomInt(2, 5);
    const children = [];
    let remainingBalance = totalBalance;
    
    for (let i = 0; i < childrenCount; i++) {
        // Ensure child currency is different from parent
        let childCurrency;
        do {
            childCurrency = generateCurrency();
        } while (childCurrency === parentCurrency && CURRENCIES.length > 1);
        
        // For the last child, use remaining balance, otherwise random portion
        let balance;
        if (i === childrenCount - 1) {
            balance = Math.max(remainingBalance, 0);
        } else {
            const maxPortion = Math.floor(remainingBalance * 0.6); // Max 60% of remaining
            balance = randomInt(Math.min(1000, remainingBalance), Math.max(maxPortion, 1000));
            remainingBalance -= balance;
        }
        
        children.push({
            currency: childCurrency,
            balance: balance,
            pl: generatePL(balance)
        });
    }
    
    return children;
}

/**
 * Generate a single financial record
 */
function generateRecord() {
    const account = generateAccountId();
    const currency = generateCurrency();
    const balance = generateBalance();
    const pl = generatePL(balance);
    const purchasingPower = balance + Math.floor(balance * (Math.random() * 0.2 - 0.1)); // ±10% variation
    
    const children = generateChildren(currency, balance);
    
    return {
        account,
        currency,
        balance,
        pl,
        purchasingPower: Math.max(purchasingPower, 0), // Ensure non-negative
        children
    };
}

/**
 * Reset account counter to a specific number
 */
function resetAccountCounter(startNumber = 59) {
    accountCounter = startNumber;
}

/**
 * Generate an array of financial records
 */
function generateRecords(count = 10, startAccountNumber = null) {
    if (startAccountNumber !== null) {
        resetAccountCounter(startAccountNumber);
    }
    
    const records = [];
    
    for (let i = 0; i < count; i++) {
        records.push(generateRecord());
    }
    
    return records;
}

/**
 * Write records to a file
 */
function writeRecordsToFile(records, filename = 'financial_records.json') {
    try {
        const jsonData = JSON.stringify(records, null, 2);
        const outputPath = path.resolve(filename);
        
        fs.writeFileSync(outputPath, jsonData, 'utf8');
        
        return {
            success: true,
            path: outputPath,
            size: jsonData.length,
            recordCount: records.length
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Main execution function
 */
function main() {
    // Parse command line arguments
    const count = process.argv[2] ? parseInt(process.argv[2]) : 10;
    const startNumber = process.argv[3] ? parseInt(process.argv[3]) : 59;
    const outputFile = process.argv[4] || 'financial_records.json';
    
    if (isNaN(count) || count <= 0) {
        console.error('Please provide a valid positive number for record count');
        console.error('Usage: node script.js [count] [startAccountNumber] [outputFile]');
        console.error('Example: node script.js 10 59 accounts.json');
        process.exit(1);
    }
    
    console.log(`Generating ${count} financial records starting from acc${startNumber}...`);
    
    const records = generateRecords(count, startNumber);
    
    // Write to file
    const result = writeRecordsToFile(records, outputFile);
    
    if (result.success) {
        console.log(`\n✅ Generated ${result.recordCount} records successfully!`);
        console.log(`📁 Written to: ${result.path}`);
        console.log(`📊 File size: ${(result.size / 1024).toFixed(2)} KB`);
        console.log(`🏦 Account numbers: acc${startNumber} to acc${startNumber + count - 1}`);
        
        // Also output first record as preview
        console.log('\n📋 Preview (first record):');
        console.log(JSON.stringify(records[0], null, 2));
    } else {
        console.error(`❌ Error writing to file: ${result.error}`);
        process.exit(1);
    }
}

// Export functions for potential module usage
module.exports = {
    generateRecord,
    generateRecords,
    generateAccountId,
    generateCurrency,
    generateBalance,
    generatePL,
    resetAccountCounter,
    writeRecordsToFile
};

// Run main function if script is executed directly
if (require.main === module) {
    main();
}