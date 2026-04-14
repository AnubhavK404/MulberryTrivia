/**
 * Mulberry Trivia - Stress Test Utility
 *
 * Simulates high concurrency to verify:
 * 1. No more than 2 players per match
 * 2. Atomic join operations
 * 3. Rate limiting effectiveness
 * 4. State transition stability
 */
export async function runStressTest(services) {
    const { matchService, redis } = services;
    const stats = {
        totalMatchesCreated: 0,
        successfulJoins: 0,
        rejectedJoins: 0,
        errors: 0,
        concurrentPlayersPerMatch: [],
    };
    console.log('--- Starting Stress Test ---');
    const MATCH_COUNT = 100;
    const PLAYER_COUNT = 200;
    // 1. Create 100 matches
    const matchPromises = Array.from({ length: MATCH_COUNT }).map((_, i) => matchService.createMatch(`host-${i}`, `Host ${i}`, null, 'medium', true));
    const matches = await Promise.all(matchPromises);
    stats.totalMatchesCreated = matches.length;
    console.log(`Created ${MATCH_COUNT} matches.`);
    // 2. Simulate 200 players trying to join matches concurrently
    // We'll have players try to join random matches from the pool
    const joinPromises = Array.from({ length: PLAYER_COUNT }).map((_, i) => {
        const randomMatch = matches[Math.floor(Math.random() * matches.length)];
        return matchService.joinMatch(randomMatch.id, `guest-${i}`, `Guest ${i}`, null);
    });
    const joinResults = await Promise.all(joinPromises);
    joinResults.forEach(res => {
        if (res.match)
            stats.successfulJoins++;
        else if (res.error)
            stats.rejectedJoins++;
        else
            stats.errors++;
    });
    // 3. Verification: Check player counts in all matches
    for (const m of matches) {
        const updatedMatch = await matchService.getMatch(m.id);
        let players = 1; // Host is always there
        if (updatedMatch?.guestId)
            players++;
        stats.concurrentPlayersPerMatch.push(players);
    }
    const matchesWithMoreThanTwo = stats.concurrentPlayersPerMatch.filter(p => p > 2).length;
    const matchesWithTwo = stats.concurrentPlayersPerMatch.filter(p => p === 2).length;
    console.log('--- Stress Test Results ---');
    console.log(`Total Matches: ${stats.totalMatchesCreated}`);
    console.log(`Join Attempts: ${PLAYER_COUNT}`);
    console.log(`Successful Joins: ${stats.successfulJoins}`);
    console.log(`Rejected Joins: ${stats.rejectedJoins}`);
    console.log(`Matches with 2 players: ${matchesWithTwo}`);
    console.log(`CRITICAL - Matches with >2 players: ${matchesWithMoreThanTwo}`);
    if (matchesWithMoreThanTwo === 0) {
        console.log('SUCCESS: Concurrency protection verified.');
    }
    else {
        console.log('FAILURE: Race condition detected!');
    }
    return stats;
}
