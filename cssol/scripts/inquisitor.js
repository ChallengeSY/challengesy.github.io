var baseStatFile;
// Wizard Engine Settings
wizardDecks = 2;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 10;
tableauShape = "trape";
tableauDepth = 0;

tableauBuilding = "downSuit";
tableauMovement = "builds";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 3;
maxRedeals = 2;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 55;

function changeDiff(firstTime) {
	var diffSel = document.getElementById("gameDiff");
	var index = diffSel.selectedIndex;
	var selected = diffSel.options;
	
	if (firstTime) {
		if (getParam("diff") != -1 && isFinite(getParam("diff"))) {
			solGame.difficulty = parseInt(getParam("diff"));
			diffSel.selectedIndex = solGame.difficulty - 1;
		} else {
			solGame.difficulty = selected[index].index + 1;
		}
	} else {
		newGame(false,true);
		
		if (solGame.totalMoves == 0) {
			solGame.difficulty = selected[index].index + 1;
			updateStatus("Difficulty successfully changed.")
		} else {
			diffSel.selectedIndex = solGame.difficulty - 1;
		}
	}

	switch (solGame.difficulty) {
		case 1:
			baseStatFile = "ladyJane";
			tableauBuilding = "downAnySuit";
			tableauMovement = "spiderStyle";
			maxRedeals = 1;
			break;
		case 2:
			baseStatFile = "inquisitor";
			tableauBuilding = "downSuit";
			tableauMovement = "builds";
			maxRedeals = 2;
			break;
	}
}
