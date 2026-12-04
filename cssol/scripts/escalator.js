var baseStatFile;
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "golfUpDnAnyWrap";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 1;
tableauShape = "mount";
tableauDepth = 7;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 28;

function changeDiff(firstTime) {
	if (firstTime) {
		var index = document.getElementById("gameDiff").selectedIndex;
		var selected = document.getElementById("gameDiff").options;
		
		solGame.difficulty = selected[index].index + 2;
	} else {
		newGame(false,true);
		if (solGame.totalMoves == 0) {
			var index = document.getElementById("gameDiff").selectedIndex;
			var selected = document.getElementById("gameDiff").options;
			
			solGame.difficulty = selected[index].index + 2;
		} else {
			document.getElementById("gameDiff").selectedIndex = solGame.difficulty - 2;
		}
	}

	switch (solGame.difficulty) {
		case 2:
			baseStatFile = "escalator";
			downturnDepth = [0];
			break;
		case 3:
			baseStatFile = "elevator";
			downturnDepth = [7];
			break;
	}
	
	if (solGame.totalMoves == 0) {
		newGame(true,true);
		renderPlayarea();
		if (!firstTime) {
			updateStatus("Difficulty successfully changed.")
		}
	}
}
