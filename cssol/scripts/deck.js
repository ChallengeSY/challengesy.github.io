baseStatFile = "deck";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "pairSameSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 4;
tableauShape = "rect";
tableauDepth = 1;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 2;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 4;

reverseRender = true;

function customRender() {
	emptyAutoRefills = 0;
	
	/*
	 * If the tableau has been emptied and the game has not been won,
	 * silently deal a new row of cards. This process saves a move.
	 */
	if (solGame.casualScore + solGame.stockRemain == 52 && solGame.casualScore < maxScore) {
		emptyAutoRefills = 1;
	}
}

function mutateSetup() {
	for (var y = 0; y < 52; y++) {
		for (var x = 0; x < 4; x++) {
			if (y > 12) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else {
				reposElement("x"+x+"y"+y,(x+2)*COLUMN_WIDTH,FANNING_Y*y);
			}
		}
	}
}
