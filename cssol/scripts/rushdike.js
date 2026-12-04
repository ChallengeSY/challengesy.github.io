var baseStatFile;
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = [7];
tableauShape = "trape";
tableauDepth = 0;

tableauBuilding = "downSuit";
tableauMovement = "yukonStyle";
emptyPileRefills = "finalRank";
emptyAutoRefills = 0;
downturnDepth = [6];

stockDealTo = 2;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 28;

function changeDiff(firstTime) {
	var diffSel = document.getElementById("gameDiff");
	var index = diffSel.selectedIndex;
	var selected = diffSel.options;
	
	var oldDiff;

	if (firstTime) {
		if (getParam("diff") != -1 && isFinite(getParam("diff"))) {
			solGame.difficulty = parseInt(getParam("diff"));
			diffSel.selectedIndex = solGame.difficulty - 1;
		} else {
			solGame.difficulty = selected[index].index + 1;
		}
	} else {
		oldDiff = solGame.difficulty - 1;
		solGame.difficulty = selected[index].index + 1;
		applyDiffSpecs();
		newGame(false,true);
		
		if (solGame.totalMoves == 0) {
			updateStatus("Difficulty successfully changed.");
		} else {
			document.getElementById("gameDiff").selectedIndex = oldDiff;
		}
	}

	applyDiffSpecs();
}

function applyDiffSpecs() {
	switch (solGame.difficulty) {
		case 1:
			downturnDepth = [0];
			tableauBuilding = "downColorAlt";

			baseStatFile = "queenie";
			break;
		case 2:
			downturnDepth = [6];
			tableauBuilding = "downSuit";
			
			baseStatFile = "rushdike";
			break;
	}
}
