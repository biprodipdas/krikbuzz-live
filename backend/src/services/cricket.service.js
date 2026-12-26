const calculateScore = (balls) => {
    let totalRuns = 0;
    let totalWickets = 0;
    let legalBalls = 0;

    for (const ball of balls) {
        totalRuns += ball.runs;

        if (ball.isWicket) {
            totalWickets++;
        }

        if (ball.isLegalDelivery) {
            legalBalls++;
        }
    }

    const overs = Math.floor(legalBalls / 6);
    const remainingBalls = legalBalls % 6;

    const runRate =
        legalBalls > 0
            ? Number((totalRuns / (legalBalls / 6)).toFixed(2))
            : 0;

    return {
        totalRuns,
        totalWickets,
        legalBalls,
        overs: `${overs}.${remainingBalls}`,
        runRate
    };
};

module.exports = {
    calculateScore
};
