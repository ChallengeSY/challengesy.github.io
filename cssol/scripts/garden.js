// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 6;
tableauShape = "rect";
tableauDepth = 6;

tableauBuilding = "downAnySuit";
tableauMovement = "oneCard";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 16;
deckCost = 52;

function mutateSetup() {
	firstFoundation = parseInt(document.getElementById("home0").style.top);
	
	for (var y = 0; y < 52; y++) {
		for (var x = 0; x < 6; x++) {
			if (y > 17) {
				reposElement("x"+x+"y"+y,-1,-1);
			} else if (firstFoundation == 0) {
				reposElement("x"+x+"y"+y,(x+1)*COLUMN_WIDTH,140+FANNING_Y*y);
			}
		}
	}
}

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
			baseStatFile = "arizona";
			tableauMovement = "builds";
			break;
		case 2:
			baseStatFile = "garden";
			overrideTitle = "the Flower Garden";
			tableauMovement = "oneCard";
			break;
	}
}
