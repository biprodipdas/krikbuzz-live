
const { calculateScore } = require("./cricket.service");

// Sample cricket deliveries
const balls = [
    {
        runs: 1,
        isWicket: false,
        isLegalDelivery: true
    },
    {
        runs: 4,
        isWicket: false,
        isLegalDelivery: true
    },
    {
        runs: 1,
        isWicket: false,
        isLegalDelivery: false
    },
    {
        runs: 0,
        isWicket: true,
        isLegalDelivery: true
    },
    {
        runs: 6,
        isWicket: false,
        isLegalDelivery: true
    },
    {
        runs: 0,
        isWicket: false,
        isLegalDelivery: true
    }
];

// Calculate score
const score = calculateScore(balls);

console.log("Cricket Score Test:");
console.log(score);
