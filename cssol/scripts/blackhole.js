baseStatFile = "blackhole";
overrideTitle = "Black Hole Solitaire";
// Wizard Engine Settings
wizardDecks = 1;
scoringModel = "golfUpDnAnyWrap";
setBaseRank("Ace");
startingCards = 0;

tableauStructure = null;
tableauWidth = 17;
tableauShape = "rect";
tableauDepth = 3;

tableauBuilding = "none";
tableauMovement = "oneCard";
emptyPileRefills = "none";
emptyAutoRefills = 0;
downturnDepth = [0];

stockDealTo = 1;
wasteDealBy = 1;
maxRedeals = 0;
maxReserve = 0;
prefilledReserve = 0;
deckCost = 51;

reverseRender = true;

function customRender() {
	if (solGame.totalMoves <= 0) {
		var swapCard;
		
		aceSwapper: {
			for (var y = 0; y < 3; y++) {
				for (var x = 0; x < 17; x++) {
					var readCard = solGame.tableau[x][y];
					
					if (readCard.rank == "Ace" && readCard.suit == "Spade") {
						// Force the Ace of Spades as the first card of the (waste) foundation pile
						swapCard = readCard;
						
						solGame.tableau[x][y] = solGame.stockPile[0];
						solGame.stockPile[0] = swapCard;
						
						break aceSwapper;
					}
				}
			}
		}
	}
}

function mutateSetup() {
	for (var y = 0; y < 3; y++) {
		for (var x = 0; x < 17; x++) {
			if (x <= 4) {
				leftPos = (x * 140) + (y * FANNING_X);
				topPos = 0;
			} else if (x <= 6) {
				leftPos = ((x - 5) * 140) + (y * FANNING_X);
				topPos = 140;
			} else if (x <= 8) {
				leftPos = ((x - 4) * 140) + (y * FANNING_X);
				topPos = 140;
			} else if (x <= 10) {
				leftPos = ((x - 9) * 140) + (y * FANNING_X);
				topPos = 280;
			} else if (x <= 12) {
				leftPos = ((x - 8) * 140) + (y * FANNING_X);
				topPos = 280;
			} else {
				leftPos = ((x - 13) * 140) + (y * FANNING_X);
				topPos = 420;
			}
			
			reposElement("x"+x+"y"+y,leftPos,topPos);
		}
	}
	
	reposElement("stock0",-1,-1); 
	
	for (var i = 0; i < 52; i++) {
		reposElement("waste"+i,280 + Math.floor(i/3),200 + Math.floor(i/3)); 
	}
}
