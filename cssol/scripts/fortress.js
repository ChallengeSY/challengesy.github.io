// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "buildUpSuit";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 10;
tableauShape = "rect";
tableauDepth = 6;

tableauBuilding = "dnUpSuit";
tableauMovement = "oneCard";
emptyPileRefills = "anyCard";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 0;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 2;
prefilledReserve = 0;
deckCost = 52;

function mutateSetup() {
	if (window.innerHeight && window.innerHeight > 768) {
		for (var b = 0; b < 52; b++) {
			for (var a = 0; a < tableauWidth; a++) {
				if (b >= 18) {
					reposElement("x"+a+"y"+b,-1,-1);
				} else if (a % 2 == 0) {
					reposElement("x"+a+"y"+b,(17-b)*FANNING_X,Math.floor(a/2)*140);
				} else {
					reposElement("x"+a+"y"+b,17*FANNING_X+COLUMN_WIDTH*2+b*FANNING_X,Math.floor(a/2)*140);
				}
			}
		}
		
		for (var c = 0; c < 4; c++) {
			reposElement("home"+c,17*FANNING_X+COLUMN_WIDTH,(c+0.5)*140);
			
			if (c < 2) {
				reposElement("open"+c,36*FANNING_X+COLUMN_WIDTH*3,(c+1.5)*140);
			}
		}
		
		document.getElementById("tableau").style.maxHeight = "695px";
	}
}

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
			setBaseRank("Ace");
			allowAnyBaseRank = false;
			reserveReusable = 2;
			baseStatFile = "bastion";
			break;
		case 2:
			setBaseRank("");
			allowAnyBaseRank = true;
			reserveReusable = 0;
			baseStatFile = "chessboard";
			break;
		case 3:
			setBaseRank("Ace");
			allowAnyBaseRank = false;
			reserveReusable = 0;
			baseStatFile = "fortress";
			break;
	}
	
	prefilledReserve = reserveReusable;
}
