var scriptTime = new Date();
var seedSlot = [];
var selectX, selectDepth, finishPtr, highestHeight, canFillColumn, seedPassword, oldPassword, cardsDealt;
var baseStatFile, passField, clockPtr, forceRender, rectangularTableau, divFrag;
const webExt = "htm";
var connectDb = (webExt == "php");
const fieldSel = document.getSelection();
const reserveStart = 50;
const COLUMN_WIDTH = 107;
const FANNING_X = 16;
var FANNING_Y = (getStorage("pileDensity") && isFinite(getStorage("pileDensity")) ? getStorage("pileDensity") : 30);
var abandonHandling = (getStorage("abandonPrompt") && isFinite(getStorage("abandonPrompt")) ? getStorage("abandonPrompt") : 1);
var facedownHints = (getStorage("downturnHints") && isFinite(getStorage("downturnHints")) ? getStorage("downturnHints") : 1);
var preferDeckId = (getStorage("cardback") && isFinite(getStorage("cardback")) ? getStorage("cardback") : -1);
var playSfx = (getStorage("playSfx") && isFinite(getStorage("playSfx")) ? getStorage("playSfx") : 1);
var playMus = (getStorage("playMus") && isFinite(getStorage("playMus")) ? getStorage("playMus") : -1);
var lastFool = (getStorage("cssolFools") && isFinite(getStorage("cssolFools")) ? getStorage("cssolFools") : -1);
var enableFools = (scriptTime.getUTCDate() == 1 && scriptTime.getUTCMonth() == 3);
var emptyAutoRefills = 0;
var undoCount = 0;
var handicapCards = 0;
var playHeight = 500;
var wasteDealBy = 1;
var useJokers = [0, 0];
var totalJokers = 0;
var excludeSuits = [];
var excludeRanks = [];
var wasteFanned = false;
var reverseRender = false;
var downturnPattern = "solid";
var pairingGame = false;
var golfGame = false;
var tallyStreak, longestStreak;
var dynamicDealCt = false;
var skipSounds = 0;
const numCardDacks = 12;
var shuffleID = Math.floor(Math.random()*numCardDacks);
var scoringModel = "buildUpSuit";
var rankValue = [-1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

var filepath = window.location.pathname;
var playDeck, searchElement, baseRank, finalRank, tableauWidth;
var wizardScoring = null;
var bestCasual = 0;
forceRender = false;
rectangularTableau = true;
traditionalStock = true;
stockDealTo = 0;

function createDivFrag(newId, newX, newY, newZ) {
	divFrag = document.createElement("div");
	divFrag.id = newId;
	divFrag.title = "";
	divFrag.className = "invis";
	divFrag.style.left = Math.floor(newX)+"px";
	if (newY >= 0) {
		divFrag.style.top = Math.floor(newY)+"px";
	} else {
		divFrag.style.bottom = Math.floor(newY)+"px";
	}
	divFrag.style.cursor = "pointer";
	divFrag.style.zIndex = newZ;
	if (!newId.startsWith("stock") && !newId.startsWith("home")) {
		divFrag.draggable = "true";
	}
}

// Automate function registration based on ID
function autoAddEvents(activeObj) {
	var workId = activeObj.id;
	// Golf-type games are very simple to play, thus most functionality is omitted from them.
	
	if (workId.startsWith("home")) {
		addEvent(activeObj, "click", playFoundation, false);
		if (!golfGame) {
			addEvent(activeObj, "dragover", allowDrop, false);
			addEvent(activeObj, "drop", playFoundation, false);
		}
	} else if (workId.startsWith("open")) {
		if (golfGame) {
			addEvent(activeObj, "click", playCard, false);
		} else {
			addEvent(activeObj, "click", playReserve, false);
			addEvent(activeObj, "dragstart", playReserve, false);
			addEvent(activeObj, "dragover", allowDrop, false);
			addEvent(activeObj, "drop", playReserve, false);
			addEvent(activeObj, "mouseup", unmuteSfx, false);
		}
	} else if (workId.startsWith("stock")) {
		addEvent(activeObj, "click", dealStock, false);
	} else if (workId.startsWith("waste")) {
		// Waste piles are complex. They get extra functionality in pairing games
		if (golfGame) {
			activeObj.draggable = "false";
			activeObj.style.cursor = "";
		} else {
			addEvent(activeObj, "click", playWaste, false);
			addEvent(activeObj, "dragstart", playWaste, false);
			if (pairingGame) {
				addEvent(divFrag, "dragover", allowDrop, false);
				addEvent(divFrag, "drop", playWaste, false);
			}
		}
	} else {
		addEvent(activeObj, "click", playCard, false);
		if (!golfGame) {
			addEvent(activeObj, "dragstart", playCard, false);
			addEvent(activeObj, "dragover", allowDrop, false);
			addEvent(activeObj, "drop", playCard, false);
			addEvent(activeObj, "mouseup", unmuteSfx, false);
		}
	}
}

function confirmLeave(event, leaveMsg) {
	if (leaveMsg == null || leaveMsg == "") {
		dispMessage = "You will abandon an unfinished game.";
	} else {
		dispMessage = leaveMsg;
	}
	
	if (solGame.gameActive && solGame.totalMoves > 0 &&
		(abandonHandling < 2 || (abandonHandling < 3 && solGame.recordWin == true))) {
		event.returnValue = dispMessage;
	}
}

function allowDrop(event) {
	event.preventDefault();
}

/*
 * Logs game using AJAX and additional aux functions
 */
function exportLog(gameWon) {
	if (baseStatFile == "seriesPlay") {
		if (gameWon > 0) {
			saveSeriesFile(true);
			if (seriesGame <= 3) {
				appendStatus("<br />The series has been saved. Tap <q>Finish</q> when you are ready to play the next game.");
			} else if (seriesScore < perfectScore) {
				appendStatus("<br />The series has been successfully completed!");
			} else {
				appendStatus("<br />A perfect score has been achieved on this series!");
			}
			appendStatus(" <a href=\"javascript:readSeriesStats('"+genStatsLink+"')\">Check your stats!</a>");
		}
	} else if (excludeSuits.length >= 4) {
		if (gameWon > 0) {
			excludeSuits = [];
			useJokers[0] -= 26;
			useJokers[1] -= 26;
			lastFool = scriptTime.getUTCFullYear();
			setStorage("cssolFools", lastFool);
			
			appendStatus("<br />April Fools! We hope you enjoyed seeing a barrage of jokers!");
		}
	} else if (connectDb) {
		// This block of code is reserved for database systems
		if (baseStatFile == "wizard") {
			if (gameWon > 0) {
				appendStatus("<br />Solitaire Wizard games are unranked. Thanks for playing.");
			}
		} else if (baseStatFile != "") {
			if (window.XMLHttpRequest) {
				//Code for modern browsers
				logRequest = new XMLHttpRequest();
			} else {
				//Legacy code, for ancient IE versions 5 and 6
				logRequest = new ActiveXObject("Microsoft.XMLHTTP");
			}

			logRequest.open("POST","../scripts/logGame.php",true);
			logRequest.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
			logRequest.send("game=" + baseStatFile + "&password=" + seedPassword + "&time=" + solGame.dealTime + "&moves=" + (solGame.totalMoves + undoCount) + "&won=" + gameWon);
			
			logRequest.onreadystatechange = function() {
				if (logRequest.readyState === 4) {
					if (logRequest.status==200) {
						appendStatus("<br />"+logRequest.responseText);
					} else {
						appendStatus("<br /><span style=\"color: rgb(255,128,0); font-weight: bold;\">Error</span>: "+logRequest.status);
					}
				}
			}
		}
	}
}

//Move processing
function recordMove() {
	if (solGame.recordPlay) {
		solGame.recordPlay = false;
		exportLog(0);
	}
	
	gameHistory.push(new gameObj(solGame));
	if (!clockPtr) {
		clockPtr = setInterval(function(){incrementSecond()},1000);
		playSound(bgMusic);
	}
	solGame.totalMoves++;
}

function undoMove() {
	var historyLength = gameHistory.length - 1;
	var undoButton = document.getElementById("undo");
	
	if (!solGame.recordWin && baseStatFile == "seriesPlay") {
		updateStatus("You may not undo a Series game that has been won.");
	} else {
		if (historyLength >= 0) {
			tallyStreak = 0;
			gameHistory[historyLength].dealTime = solGame.dealTime;
			solGame = new gameObj(gameHistory.pop());
			
			playSound(cardDown);
			if (!traditionalStock || stockDealTo < 0 || stockDealTo > 1) {
				cardsDealt = wizardDecks * (52+totalJokers) - solGame.stockRemain;
			}
		
			if (allowAnyBaseRank && solGame.casualScore <= 0) {
				setBaseRank("");
			}
		}

		undoCount++;
		forceRender = true;
		renderPlayarea();
	}
}

//Tracks time
function incrementSecond() {
	if (solGame.gameActive) {
		solGame.dealTime++;
	}
}

//Resets internal data
function resetInternals() {
	var scoreIndi;

	if (clockPtr) {
		clearInterval(clockPtr);
		clockPtr = null;
	}

	gameHistory = new Array();
	
	solGame.totalMoves = 0;
	solGame.gameActive = true;
	solGame.recordPlay = (baseStatFile != "wizard");
	solGame.recordWin = solGame.recordPlay;
	solGame.casualScore = 0;
	solGame.dealTime = 0;
	
	scoreIndi = document.getElementById("casualScore");
	if (scoreIndi) {
		scoreIndi.innerHTML = solGame.casualScore - handicapCards;
	}
	
	undoCount = 0;
	selectX = -1;
}

//Restarts game
function restartGame(penalize) {
	var preserveWin, gameTime, moveCount;

	//Records eligibility to win and game time
	preserveWin = solGame.recordWin;
	gameTime = solGame.dealTime;
	moveCount = solGame.totalMoves + undoCount;
	
	if (!preserveWin && baseStatFile == "seriesPlay") {
		updateStatus("You may not restart a Series game that has been won.");
	} else {
		//Ask if necessary
		if (solGame.gameActive && solGame.totalMoves > 0 && !penalize && confirm("Confirm game restart?")) {
			solGame.gameActive = false;
		}
		
		//Restarts a game using the same seed
		if (!solGame.gameActive || penalize || solGame.totalMoves == 0) {
			newGame(false,false);
		}
		
		if (solGame.totalMoves == 0) {
			solGame.recordWin = preserveWin;
			solGame.dealTime = gameTime;
			undoCount = moveCount;
			updateStatus("Restart successful");
		}
	}
}

//Register events
function addEvent(object, evName, fnName, cap) {
	if (object.addEventListener) {
		 object.addEventListener(evName, fnName, cap);
		 /*
	} else if (object.attachEvent) {
		 object.attachEvent("on" + evName, fnName);
		 */
	} else {
		if (evName = "click") {
			object.onclick = fnName;
		}
	}
}

//Handle card selection

function selectCard(object) {
	newClasses = object.className;
	if (!object.className.endsWith("cardSelected")) {
		newClasses = object.className + " cardSelected";
	}
	applyClasses(object,newClasses);
	if (!finishPtr) {
		playSound(cardUp);
	}
}

function emptySelection() {
	if (fieldSel) {
		fieldSel.empty();
	}
}

function deselectCard(object) {
	newClasses = object.className;
	if (object.className.endsWith("cardSelected")) {
		newClasses = object.className.slice(0, -13);
	}
	applyClasses(object,newClasses);
	if (!finishPtr) {
		playSound(cardDown);
	}
	emptySelection();
}

function deselectAll() {
	var selElements = document.getElementsByClassName("cardSelected");
	selectX = -1;
	selectDepth = 0;

	for (d = selElements.length-1; d >= 0; d--) {
		if (typeof selElements[d] !== "undefined" && selElements[d].className.endsWith("cardSelected")) {
			deselectCard(selElements[d]);
		}
	}
	
	if (skipSounds == 2) {
		skipSounds = 0;
	}
}

function unmuteSfx() {
	skipSounds = 0;
}

function applyClasses(object, newClasses) {
	object.className = newClasses;
}

function setOpacity(object, value) {
	// Apply the opacity value for IE and non-IE browsers
	object.style.filter = "alpha(opacity = " + value + ")";
	object.style.opacity = value/100;
}

function cardsConnected(cardBottom, cardTop) {
	if (solGame.spiderCon == "downSuit") {
		return (getSuit(cardBottom) == getSuit(cardTop) && rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)] + 1);
	} else if (solGame.spiderCon == "downDiffSuit") {
		return (getSuit(cardBottom) != getSuit(cardTop) && rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)] + 1);
	} else if (solGame.spiderCon == "downColor") {
		return (getColor(cardBottom) == getColor(cardTop) && rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)] + 1);
	} else if (solGame.spiderCon == "downColorAlt") {
		return (getColor(cardBottom) != getColor(cardTop) && rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)] + 1);
	} else if (solGame.spiderCon == "downAnySuit") {
		return (rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)] + 1);
	} else if (solGame.spiderCon == "sameRank") {
		return (rankValue[getRank(cardTop)] == rankValue[getRank(cardBottom)]);
	}
	return false;
}

//Renders the entire play area
function renderPlayarea() {
	var newImage, newInner, newTitle, newCard;
	var spiderScore = 0;
	var spiderCombo = 0;
	var baseTopPos = 0;
	var baseLeftPos = 0;
	newCard = null;
	skipSounds = 1;

	if (reverseRender) {
		customRender();
	}
	
	//Auto-refill empty tableau piles
	if (emptyAutoRefills > 0 && (solGame.stockRemain > 0 || solGame.wasteSize >= 0)) {
		// From the waste/stock pile
		for (x = 0; x < 49; x++) {
			searchElement = document.getElementById("x"+x+"y0");
			if (searchElement && !solGame.tableau[x][0]) {
				for (i = 0; i < emptyAutoRefills; i++) {
					if (solGame.stockRemain > 0) {
						if (solGame.wasteSize < 0) {
							newCard = quickDealStock();
						}
						
						if (newCard) {
							solGame.tableau[x][i] = newCard;
						} else if (solGame.wasteSize >= 0) {
							solGame.tableau[x][i] = solGame.stockPile[solGame.wasteSize];
							deleteEntry();
						}
					} else if (solGame.wasteSize >= 0) {
						solGame.tableau[x][i] = solGame.stockPile[solGame.wasteSize];
						deleteEntry();
					}
				}
			}
		}
	} else if (emptyAutoRefills < 0 && reserveStacked != null) {
		for (x = 0; x < 49; x++) {
			searchElement = document.getElementById("x"+x+"y0");
			if (searchElement && !solGame.tableau[x][0]) {
				var stackSizes = [0];
				var workStack = -1;
				
				for (var j = 0; j < 48; j++) {
					if (reserveStacked.indexOf(j) >= 0) {
						workStack++;
					}
					
					if (solGame.reserveSlot[j]) {
						if (workStack >= stackSizes.length) {
							stackSizes.push(0);
						}
						
						stackSizes[workStack]++;
					}
				}
				
				console.log(stackSizes);
				
				for (var k = 0; k < stackSizes.length; k++) {
					workStack = reserveStacked[k];
					
					if (stackSizes[k] > 0 && stackSizes[k] >= Math.max(...stackSizes)) {
						solGame.tableau[x][0] = solGame.reserveSlot[workStack+stackSizes[k]-1];
						solGame.reserveSlot[workStack+stackSizes[k]-1] = null;
						break;
					}
				}
			}
		}
	}
	
	var spiderThresh = 12;
	if (solGame.spiderCon == "sameRank") {
		spiderThresh = 4;
	}

	//Tableau
	for (x = 0; x < 49; x++) {
		for (y = 0; y < 312; y++) {
			if (y == 0) {
				solGame.prevHeight[x] = solGame.height[x];

				if (spiderCombo > 0 && spiderCombo < spiderThresh) {
					spiderScore--;
				}
				spiderCombo = 0;
			}
			
			searchElement = document.getElementById("x"+x+"y"+y);
			if (searchElement && (y <= solGame.height[x] + 2 || y <= solGame.prevHeight[x] + 2 ||
				y == 0 || solGame.tableau[x][y] || !rectangularTableau || forceRender)) {
				if (solGame.tableau[x][y]) {
					renderDiv(searchElement,"play" + (solGame.tableau[x][y].deckID % numCardDacks));
					
					if (y < solGame.downturn[x] &&
						(downturnPattern == "solid" || downturnPattern == "odd" && y % 2 == 0 || downturnPattern == "even" && y % 2 == 1)) {
						newInner = "";
						newTitle = "Face-down card";
						if ((y + 1 == solGame.downturn[x] && facedownHints == 2) || facedownHints > 2) {
							newTitle = "(" + solGame.tableau[x][y].nameParse() + ")";
						}
					} else {
						newInner = solGame.tableau[x][y].innerCode();
						newTitle = solGame.tableau[x][y].nameParse();
						
						if ((y == 0 && (solGame.tableau[x][y].rank == "King" || solGame.spiderCon == "sameRank")) || (y > 0 && y > solGame.downturn[x] && cardsConnected(solGame.tableau[x][y],solGame.tableau[x][y-1]))) {
							spiderScore++;
							spiderCombo++;
						} else {
							if (spiderCombo > 0 && spiderCombo < spiderThresh) {
								spiderScore--;
							}
							spiderCombo = 0;
						}
					}
				} else {
					newInner = "";
					
					if (spiderCombo > 0 && spiderCombo < spiderThresh) {
						spiderScore--;
					}
					spiderCombo = 0;
					
					if (y == 0 && rectangularTableau) {
						renderDiv(searchElement,"empty");
						newTitle = "Empty tableau pile";
						
						solGame.height[x] = -1;
					} else {
						renderDiv(searchElement,"invis");
						newTitle = "";

						if (solGame.tableau[x][y-1]) {
							solGame.height[x] = y - 1;
						}
					}
				}
				
				if (newInner != searchElement.innerHTML || forceRender) {
					searchElement.innerHTML = newInner;
				}
				searchElement.title = newTitle;
			} else {
				if (solGame.tableau[x][y-1]) {
					solGame.height[x] = y - 1;
				}
			}
		}
	}
	
	if (rectangularTableau) {
		//Reveal unobstructed downturned cards for rectangular tableaux
		for (var x = 0; x < 49; x++) {
			if (solGame.height[x] + 1 == solGame.downturn[x] && solGame.downturn[x] > 0) {
				if (downturnPattern == "solid") {
					solGame.downturn[x]--;
				} else {
					solGame.downturn[x] = Math.max(solGame.downturn[x] - 2,0);
				}
				var deltaY = solGame.downturn[x] - 1;
				
				searchElement = document.getElementById("x"+x+"y"+solGame.height[x]);
				newInner = solGame.tableau[x][solGame.height[x]].innerCode();
				newTitle = solGame.tableau[x][solGame.height[x]].nameParse();
					
				if (newInner != searchElement.innerHTML || forceRender) {
					searchElement.innerHTML = newInner;
					searchElement.title = newTitle;
				}
				
				if (deltaY >= 0 && facedownHints >= 2) {
					searchElement = document.getElementById("x"+x+"y"+deltaY);
					searchElement.title = "(" + solGame.tableau[x][deltaY].nameParse() + ")";
				}
			}
		}
	} else {
		//Mountain/Parallelogram tableaux have greater complexity, thanks to potentially having 2 other cards sitting on top of each card
		var firstRowShift = (parseInt(document.getElementById("x0y0").style.left) > 0);
		
		for (var y = 0; y < 323; y++) {
			var oddRow = (y % 2 == 0);
			
			for (var x = 0; x < 49; x++) {
				searchElement = document.getElementById("x"+x+"y"+y);
				if (searchElement && solGame.tableau[x][y]) {
					//We determine which two neighbors to analyzze
					var lx = x - 1 + (firstRowShift == oddRow ? 1 : 0);
					var hx = lx + 1;
					lx = Math.max(lx, 0);
					
					//If one or both cards are on top of this card, mark it obstructed
					solGame.obstructed[x][y] = (solGame.tableau[lx][y+1] || solGame.tableau[hx][y+1]);
					
					//If no obstruction and face down, flip face up; if necessary
					if (!solGame.obstructed[x][y] && solGame.downturn[x] == y + 1) {
						if (downturnPattern == "solid") {
							solGame.downturn[x]--;
						} else {
							solGame.downturn[x] = Math.max(solGame.downturn[x] - 2,0);
						}
						
						newInner = solGame.tableau[x][y].innerCode();
						newTitle = solGame.tableau[x][y].nameParse();
							
						if (newInner != searchElement.innerHTML || forceRender) {
							searchElement.innerHTML = newInner;
							searchElement.title = newTitle;
						}
					}
				}
			}
		}
	}
	
	//Foundation piles
	for (i = 0; i < 24; i++) {
		searchElement = document.getElementById("home"+i);
		
		if (searchElement) {
			if (solGame.foundationPile[i]) {
				newInner = solGame.foundationPile[i].innerCode();
				newTitle = solGame.foundationPile[i].nameParse();
				renderDiv(searchElement,"card");

				spiderScore = spiderScore + 13;
			} else {
				newInner = emptyFoundationSlot();
				newTitle = "Empty Foundation Pile";
				renderDiv(searchElement,"empty");
			}
			
			if (newInner != searchElement.innerHTML || forceRender) {
				searchElement.innerHTML = newInner;
				searchElement.title = newTitle;
			}
		} else {
			break;
		}
	}
	
	//Reserve pool
	for (i = 0; i < 48; i++) {
		searchElement = document.getElementById("open"+i);
		
		if (searchElement) {
			if (solGame.reserveSlot[i]) {
				if (!reserveFacedown || i == 48 || !solGame.reserveSlot[i+1] || reserveStacked.indexOf(i+1) >= 0) {
					newInner = solGame.reserveSlot[i].innerCode();
					newTitle = solGame.reserveSlot[i].nameParse();
					renderDiv(searchElement, "card");
				} else {
					renderDiv(searchElement, "play" + (solGame.reserveSlot[i].deckID % numCardDacks));
					
					newInner = "";
					newTitle = "Face-down card";
					if (i >= 47 || (!solGame.reserveSlot[i+2] && facedownHints == 2) || facedownHints > 2) {
						newTitle = "(" + solGame.reserveSlot[i].nameParse() + ")";
					}
				}
				
			} else {
				newInner = "";
				newTitle = "Empty Reserve Slot";
				
				if (reserveReusable > i || stockDealTo == 4) {
					renderDiv(searchElement, "empty");
				} else {
					renderDiv(searchElement, "invis");
				}
			}
			
			if (newInner != searchElement.innerHTML || forceRender) {
				searchElement.innerHTML = newInner;
			}
			searchElement.title = newTitle;
		} else {
			break;
		}
	}
	
	//Stock pile
	for (var i = 0; i < 42; i++) {
		searchElement = document.getElementById("stock"+i);
		
		if (searchElement) {
			if (solGame.stockRemain > (2+wizardDecks)*i) {
				var checkWaste = document.getElementById("waste0");
				var backID = 0;
				
				if (checkWaste && traditionalStock) {
					backID = solGame.stockPile[solGame.wasteSize+1].deckID;
				} else {
					var nextCard = checkNextCard();
					backID = nextCard.deckID;
				}
				
				backID = backID % numCardDacks;
				
				if (solGame.stockRemain > (2+wizardDecks)*(i+1)) {
					renderDiv(searchElement,"playStack");
				} else {
					renderDiv(searchElement,"play" + backID);
				}
				
				if (i == 0) {
					searchElement.innerHTML = "";
				}
			} else {
				if (i == 0) {
					renderDiv(searchElement,"empty");
					searchElement.innerHTML = emptyStockPile();
				} else {
					renderDiv(searchElement,"invis");
				}
			}
			
			var tooltip = "Stock: " + solGame.stockRemain;
			if (solGame.redeals == Infinity) {
				tooltip += " \nRedeals: Endless";
			} else {
				tooltip += " \nRedeals: " + solGame.redeals;
			}
			searchElement.title = tooltip;
		} else {
			break;
		}
	}
	
	//Waste pile
	for (var i = 0; i < 324; i++) {
		searchElement = document.getElementById("waste"+i);
		if (searchElement) {
			if (!wasteFanned) {
				if (i == 0) {
					baseLeftPos = parseInt(searchElement.style.left.substr(0,searchElement.style.left.length - 2));
					baseTopPos = parseInt(searchElement.style.top.substr(0,searchElement.style.top.length - 2));
					
					leftPos = baseLeftPos;
					topPos = baseTopPos;
				} else {
					if (wasteDealBy > 1 && i >= solGame.wasteSize - (wasteDealBy - 1) && i <= solGame.wasteSize) {
						fanStack = Math.min(wasteDealBy - 1,solGame.wasteSize) + (i - solGame.wasteSize);
						push = FANNING_X * fanStack;
						
						if (fanStack <= 0) {
							leftPos = baseLeftPos + Math.floor(i/(2+wizardDecks));
							topPos = baseTopPos + Math.floor(i/(2+wizardDecks));
						} else {
							leftPos = baseLeftPos + Math.floor((i-fanStack)/(2+wizardDecks)) + push;
							topPos = baseTopPos + Math.floor((i-fanStack)/(2+wizardDecks));
						}
					} else {
						leftPos = baseLeftPos + Math.floor(i/(2+wizardDecks));
						topPos = baseTopPos + Math.floor(i/(2+wizardDecks));
					}
				}

				searchElement.style.left = leftPos+"px";
				searchElement.style.top = topPos+"px";
			}
			
			if (solGame.wasteSize >= i) {
				renderDiv(searchElement,"card");
				newInner = solGame.stockPile[i].innerCode();
				newTitle = solGame.stockPile[i].nameParse();
			} else if (i == 0 && golfGame) {
				renderDiv(searchElement,"empty");
				newInner = emptyFoundationSlot();
				newTitle = "Empty foundation pile";
			} else {
				renderDiv(searchElement,"invis");
				newInner = "";
				newTitle = "";
			}
			
			if (newInner != searchElement.innerHTML || forceRender) {
				searchElement.innerHTML = newInner;
				searchElement.title = newTitle;
			}
		} else {
			break;
		}
	}

	//Apply Spider Scoring, if appropriate
	if (solGame.spiderCon) {
		solGame.casualScore = spiderScore;
	}
	bestCasual = Math.max(bestCasual, solGame.casualScore);

	searchElement = document.getElementById("autoBuild");
	if (searchElement) {
		searchElement.disabled = (baseRank == "");
	}
	searchElement = document.getElementById("undoMove");
	if (searchElement) {
		searchElement.disabled = (gameHistory.length < 1 || solGame.casualScore >= maxScore);
	}
	searchElement = document.getElementById("casualScore");
	if (searchElement) {
		searchElement.innerHTML = solGame.casualScore - handicapCards;
	}
	searchElement = document.getElementById("moneyScore");
	if (searchElement) {
		searchElement.innerHTML = solGame.moneyScore;
	}
	deselectAll();
	skipSounds = 0;
	forceRender = false;
	if (!reverseRender && baseStatFile != "blackjack") {
		try {
			customRender();
		} catch(err) {
			// Blank catch. Only a few games require additional rendering
		}
	}
	updateStatus("&emsp;");
	if (fieldSel) {
		fieldSel.empty();
	}
}

function renderDiv(workObj, newClass) {
	switch (newClass) {
		case "invis":
			newClasses = "invis";
			break;
		case "empty":
			newClasses = "empty";
			break;
		case "empty hilight":
			newClasses = "empty cardSelected";
			break;
		case "playStack":
			newClasses = "card backstack";
			break;
		default:
			newClasses = "card";
			break;
	}
	
	if (newClass.startsWith("play")) {
		newClasses = "card back"+newClass.substring(4);
	}
	
	applyClasses(workObj,newClasses);
}

function emptyFoundationSlot() {
	return "<div>\n" +
		"<div class=\"spotA1\">&spades;</div>\n" + 
		"<div class=\"spotA5\">&hearts;</div>\n" + 
		"<div class=\"spotC1\">&diams;</div>\n" + 
		"<div class=\"spotC5\">&clubs;</div>\n" + 
		"</div>\n"; 
}

function emptyStockPile() {
	var redealSymbol = "<span class=\"reds\">&#10006;</span>";
	
	if (solGame.redeals > 0) {
		redealSymbol = "<span style=\"color: lime;\">&#10004;</span>";
	}
	
	return "<div>\n" +
		"<div class=\"ace\">" + redealSymbol + "</div>\n" + 
		"</div>\n"; 
}

function toggleHelp() {
	var helpPanel = document.getElementById("helpPanel");

	if (helpPanel.style.display == "block") {
		helpPanel.style.display = "none";
	} else {
		helpPanel.style.display = "block";
	}
	
	resizeHeight();
}

function togglePass() {
	var passPanel = document.getElementById("passDisp");

	if (passPanel.style.display == "inline") {
		passPanel.style.display = "none";
	} else {
		passPanel.style.display = "inline";
	}
}

function resizeHeight() {
	if (window.innerHeight) {
		var banner = document.getElementById("banner");
		var helpPanel = document.getElementById("helpPanel");
		var heightModifier = 165, bannerHeight = 0;
		
		var stockPile = document.getElementById("stock0");
		var foundationPool = document.getElementById("home0");
		
		if (banner) {
			if (window.innerHeight <= 600) {
				bannerHeight = 0;
				banner.style.display = "none";
			} else {
				bannerHeight = 85;
				banner.style.display = "";
			}
		}
		
		heightModifier = 80 + bannerHeight;

		if (helpPanel && helpPanel.style.display != "none") {
			heightModifier += helpPanel.offsetHeight;
		}
		
		playHeight = window.innerHeight - heightModifier;
		document.getElementById("tableau").style.height = playHeight+"px";
		
		var cmdPanel = document.getElementById("commandPanel");
		
		if (cmdPanel) {
			if (!stockPile || foundationPool ||
				filepath.search("/games/scorpion") >= 0 || filepath.search("/games/trillium") >= 0) {
				maxHeight = document.getElementById("tableau").style.maxHeight;
				commandOffset = 71 + Math.ceil(bannerHeight/10) + helpPanel.offsetHeight;
				
				if (isFinite(parseInt(maxHeight)) && playHeight > parseInt(maxHeight)) {
					commandOffset = window.innerHeight - parseInt(maxHeight) - bannerHeight;
				}
				
				cmdPanel.style.bottom = commandOffset+"px";
			} else {
				cmdPanel.style.top = 13 + Math.max(bannerHeight-8,0) +"px";
			}
		}
	}
}

function changeHeight(delta) {
	playHeight += delta;
	
	if (playHeight < 300) {
		playHeight = 300;
	}

	if (playHeight > 800) {
		playHeight = 800;
	}
	
	document.getElementById("tableau").style.height = playHeight+"px";
}

function setBaseRank(newBaseRank) {
	baseRank = newBaseRank;
	finalRank = "";
	if (baseRank != "") {
		switch (baseRank) {
			case "Ace":
				finalRank = "King";
				break;
			case "2":
				finalRank = "Ace";
				break;
			case "Jack":
				finalRank = "10";
				break;
			case "Queen":
				finalRank = "Jack";
				break;
			case "King":
				finalRank = "Queen";
				break;
			default:
				finalRank = parseInt(baseRank) - 1;
				break;
		}
	}
}

function getDealTime(override) {
	var gameSeconds, gameMinutes, gameHours, clearTime, remainingTime;
	
	if (override) {
		remainingTime = override;
	} else {
		remainingTime = solGame.dealTime;
	}
	gameHours = Math.floor(remainingTime/3600);
	remainingTime = remainingTime - gameHours * 3600;
	gameMinutes = Math.floor(remainingTime/60);
	remainingTime = remainingTime - gameMinutes * 60;
	gameSeconds = remainingTime;

	clearTime = "";
	if (gameHours > 0) {
		clearTime = gameHours + ":";
		if (gameMinutes < 10) {
			clearTime = clearTime + "0";
		}
		clearTime = clearTime + gameMinutes + ":";
		if (gameSeconds < 10) {
			clearTime = clearTime + "0";
		}
		clearTime = clearTime + gameSeconds;
	} else {
		clearTime = gameMinutes + ":";
		if (gameSeconds < 10) {
			clearTime = clearTime + "0";
		}
		clearTime = clearTime + gameSeconds;
	}
	
	return clearTime;
}

const qualReq = "<br />To qualify, please start a <b>new game</b> without using the password feature.";

//Common end-game messages
function gameWon() {
	if (solGame.totalMoves <= 0) {
		updateStatus("Congratulations! You won a game by doing absolutely nothing!" + qualReq);
	} else if (solGame.recordWin || baseStatFile == "wizard") {
		solGame.recordWin = false;
		var compliment = "Congratulations!";
		if (undoCount <= 0) {
			compliment = "Perfect!!";
		}
		
		updateStatus(compliment+" You won the game in "+getDealTime()+" and in "+(solGame.totalMoves + undoCount)+" moves!");
		exportLog(1);
	} else {
		updateStatus("Congratulations! You won the game!" + qualReq);
	}
	playSound(gameWonSnd);
	solGame.gameActive = false;
}

function noMovesLeft() {
	if (solGame.totalMoves <= 0) {
		updateStatus("Well... No moves can be made at all!");
	} else {
		updateStatus("Defeat! No legal moves remain!");
		playSound(gameLostSnd);
		stopMusic();
	}
	if (baseStatFile != "seriesPlay") {
		solGame.gameActive = false;
	}
}

//Updates the app status bar
function updateStatus(newMessage) {
	var statusBar = document.getElementById("statusBar");
	
	statusBar.innerHTML = newMessage;
}

function appendStatus(newMessage) {
	var statusBar = document.getElementById("statusBar");
	var oldMessage = statusBar.innerHTML;
	
	statusBar.innerHTML = oldMessage + newMessage;
}

//Sound management
function playSound(playObj) {
	playObj.play();
}

function stopMusic() {
	bgMusic.stop();
}

//Loads common sound effects
function loadSoundEffects() {
	cardUp = new sound("../sfx/cardUp.wav");
	cardDown = new sound("../sfx/cardDn.wav");
	scoreCard = new sound("../sfx/scoreCard.wav");
	redealSnd = new sound("../sfx/redeal.wav");
	
	gameWonSnd = new sound("../sfx/gameWon.wav");
	gameLostSnd = new sound("../sfx/gameLost.wav");
	
	bgMusic = new sound("../sfx/mus/Tunnel Routine.mp3");
}

//sound object
function sound(src) {
	var bgmFile = (src.search("/mus/") >= 0);
	
	if ((playSfx > 0 && !bgmFile) || (playMus > 0 && bgmFile)) {
		this.sound = document.createElement("audio");
		this.sound.src = src;
		this.sound.setAttribute("preload", "auto");
		if (bgmFile) {
			this.sound.setAttribute("loop", "loop");
		}
		this.sound.setAttribute("controls", "none");
		this.sound.style.display = "none";
		
		document.body.appendChild(this.sound);
		this.play = function(){
			if (!bgmFile) {
				this.sound.currentTime = 0;
			}
			this.sound.play();
		}
		this.stop = function(){
			this.sound.pause();
			if (bgmFile) {
				this.sound.currentTime = 0;
			}
		}
	} else {
		// Blank functions, to protect against errors
		this.play = function() {}
		this.stop = function() {}
	}
} 

// Array management
function emptyDoubleArray(sizeA,sizeB) {
	var createArrays = new Array(sizeA);
	for (var o = 0; o < createArrays.length; o++) {
		createArrays[o] = new Array(sizeB);
	}
	
	return createArrays;
}

function emptySingleArray(sizeA, initA) {
	var createArrays = new Array(sizeA);
	if (typeof initA !== undefined) {
		for (var o = 0; o < createArrays.length; o++) {
			createArrays[o] = initA;
		}
	}
	
	return createArrays;
}

function cloneDoubleArray(orgArray) {
	newArray = new Array();
	
	for (var d = 0; d < orgArray.length; d++) {
		newArray[d] = new Array();
		
		for (var e = 0; e < orgArray[d].length; e++) {
			newArray[d][e] = orgArray[d][e];
		}
	}
	
	return newArray;
}

function cloneSingleArray(orgArray) {
	newArray = new Array();
	
	for (var c = 0; c < orgArray.length; c++) {
		newArray[c] = orgArray[c];
	}
	
	return newArray;
}

// Game object
function gameObj(source) {
	if (source == null) {
		this.tableau        = emptyDoubleArray(49,324);
		this.height         = emptySingleArray(49,0);
		this.prevHeight     = emptySingleArray(49,0);
		this.downturn       = emptySingleArray(49,0);
		this.obstructed     = emptyDoubleArray(49,324);
		this.foundationPile = emptySingleArray(24,null);
		this.reserveSlot    = emptySingleArray(48,null);
		this.stockPile      = emptySingleArray(323,null);
		this.casualScore    = 0;
		this.moneyScore     = null;
		this.stockRemain    = 0;
		this.wasteSize      = -1;
		this.totalMoves     = 0;
		this.difficulty     = 2;
		this.redeals        = 0;
		this.dealTime       = 0;
		this.spiderCon      = null;
		this.gameActive     = false;
		this.recordGame     = true;
		this.recordWin      = true;
	} else {
		this.tableau        = cloneDoubleArray(source.tableau);
		this.height         = cloneSingleArray(source.height);
		this.prevHeight     = cloneSingleArray(source.prevHeight);
		this.downturn       = cloneSingleArray(source.downturn);
		this.obstructed     = cloneDoubleArray(source.obstructed);
		this.foundationPile = cloneSingleArray(source.foundationPile);
		this.reserveSlot    = cloneSingleArray(source.reserveSlot);
		this.stockPile      = cloneSingleArray(source.stockPile);
		this.casualScore    = source.casualScore;
		this.moneyScore     = source.moneyScore;
		this.stockRemain    = source.stockRemain;
		this.wasteSize      = source.wasteSize;
		this.totalMoves     = source.totalMoves;
		this.difficulty     = source.difficulty;
		this.redeals        = source.redeals;
		this.dealTime       = source.dealTime;
		this.spiderCon      = source.spiderCon;
		this.gameActive     = source.gameActive;
		this.recordGame     = source.recordGame;
		this.recordWin      = source.recordWin;
	}
}

var solGame = new gameObj(null);

// Blank history array
var gameHistory = new Array();

//solDeck object
function solDeck(numDecks) {

	this.cards = [];
	var suits = ["Club", "Diamond", "Heart", "Spade"];
	var ranks = ["Ace", "2", "3", "4", "5", "6", "7", "8", "9",
		"10", "Jack", "Queen", "King"];
	
	if (preferDeckId >= 0) {
		shuffleID = preferDeckId - 1;
	}

	// Generate the array of solCard objects
	var cardCount = 0;
	for (var d = 0; d < numDecks; d++) {
		for (var i = 0; i < 4; i++) {
			for (var j = 0; j < 13; j++) {
				if (excludeRanks.indexOf(ranks[j]) < 0 && excludeSuits.indexOf(suits[i]) < 0) {
					this.cards[cardCount++] = new solCard(suits[i], ranks[j], shuffleID);
				}
			}
		}
		for (var k = 0; k < Math.max(...useJokers); k++) {
			if (k < useJokers[0]) {
				this.cards[cardCount++] = new solCard("Black", "Joker", shuffleID);
			}
			if (k < useJokers[1]) {
				this.cards[cardCount++] = new solCard("Red", "Joker", shuffleID);
			}
		}
		if (preferDeckId == -1) {
			shuffleID++;
		}
	}
	
	// Shuffle method to randomize the card order
	this.shuffle = function () {
		for (var c = this.cards.length - 1; c > 0; c--) {
			let d = Math.floor(Math.random() * (c + 1));
			[this.cards[c], this.cards[d]] = [this.cards[d], this.cards[c]];
		}
	}

	// Deal a card
	this.dealCard = function() {
		return this.cards.shift();
	}
	
	this.createEmptyCard = function() {
		return new solCard(suits[0], ranks[0], shuffleID);
	}
}

//solCard object
function solCard(suit, rank, newID) {

	this.suit = suit; // Club, Diamond, Heart, or Spade
	this.rank = rank; // 2 through 10, Jack, Queen, King, or Ace
	this.deckID = newID;

}
	
solCard.prototype.innerCode = function() {
	var outerShell = "";
	var innerShell = "";
	var suitPip = "&" + this.suit.toLowerCase() + "s;";
	var faceImg = "";
	var cornerRank = this.rank.charAt(0);
	if (this.rank == "10") {
		cornerRank = "10";
	}

	if (this.rank == "Joker") {
		cornerRank = "&#9884;";
		suitPip = "";
	} else if (this.suit == "Diamond") {
		suitPip = "&diams;";
	}
	var cornerIndex = cornerRank + "<br />" + suitPip;
	
	if (this.rank == "King" || this.rank == "Queen" || this.rank == "Jack") {
		if (filepath.startsWith("/cssol/games/") || filepath.startsWith("/cssol/wizard/") || filepath.startsWith("/cssol/series/")) {
			faceImg = "../gfx/" + this.rank.toLowerCase() + ".gif";
		} else {
			faceImg = "gfx/" + this.rank.toLowerCase() + ".gif";
		}
		innerShell = "<div class=\"indexA\">" + cornerIndex + "</div>\n" +
			"<div class=\"indexB\">" + cornerIndex + "</div>\n" +
			"<img class=\"face\" src=\"" + faceImg + "\" alt=\"\" width=\"80\" height=\"130\" draggable=\"false\" />\n" +
			"<div class=\"spotA1\">" + suitPip + "</div>\n" +
			"<div class=\"spotC5\">" + suitPip + "</div>\n";
	} else {
		
		innerShell = "<div class=\"indexA\">" + cornerIndex + "</div>\n" +
			"<div class=\"indexB\">" + cornerIndex + "</div>\n";

		switch (this.rank) {
			case "Joker":
				innerShell = innerShell +
					"<div class=\"ace\">" + cornerRank + "</div>\n";
				break;
			case "Ace":
				innerShell = innerShell +
					"<div class=\"ace\">" + suitPip + "</div>\n";
				break;
			case "2":
				innerShell = innerShell +
					"<div class=\"spotB1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotB5\">" + suitPip + "</div>\n";
				break;
			case "3":
				innerShell = innerShell +
					"<div class=\"spotB1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotB3\">" + suitPip + "</div>\n" + 
					"<div class=\"spotB5\">" + suitPip + "</div>\n";
				break;
			case "4":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "5":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotB3\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "6":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA3\">" + suitPip + "</div>\n" +
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC3\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "7":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA3\">" + suitPip + "</div>\n" +
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotB2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC3\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "8":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA3\">" + suitPip + "</div>\n" +
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotB2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotB4\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC3\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "9":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA2\">" + suitPip + "</div>\n" +
					"<div class=\"spotA4\">" + suitPip + "</div>\n" +
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotB2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC4\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
			case "10":
				innerShell = innerShell +
					"<div class=\"spotA1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotA2\">" + suitPip + "</div>\n" +
					"<div class=\"spotA4\">" + suitPip + "</div>\n" +
					"<div class=\"spotA5\">" + suitPip + "</div>\n" +
					"<div class=\"spotB2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotB4\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC1\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC2\">" + suitPip + "</div>\n" + 
					"<div class=\"spotC4\">" + suitPip + "</div>\n" +
					"<div class=\"spotC5\">" + suitPip + "</div>\n";
				break;
		}
	}
	
	outerShell = "<div class=\"front " + this.suit.toLowerCase() + "s\">\n" 
	outerShell = outerShell + innerShell + "</div>\n"; 
	
	return outerShell;
}

solCard.prototype.passValue = function () {
	var passStr = this.suit.substring(0,1);
	
	if (this.rank == "Joker") {
		passStr += "O";
	} else if (this.rank == "10") {
		passStr += "T";
	} else {
		passStr += this.rank.substring(0,1);
	}
	
	return passStr.toUpperCase();
}
	
solCard.prototype.nameParse = function () {
	var fullName = this.rank + " of " + this.suit + "s";
	if (this.rank == "Joker") {
		fullName = this.rank + " - " + this.suit;
	}

	return fullName;
}

//Data extraction
function getSuit(object) {
	var suits = ["Club", "Diamond", "Heart", "Spade", "Black", "Red"];
	
	for (var i = 0; i < 6; i++) {
		if (object.suit == suits[i]) {
			return i;
		}
	}
}

function getColor(object) {
	if (getSuit(object) == 0 || getSuit(object) == 3 || getSuit(object) == 4) {
		return 0;
	} else {
		return 1;
	}
}

function getRank(object) {
	var ranks = ["Joker", "Ace", "2", "3", "4", "5", "6", "7", "8",
		"9", "10", "Jack", "Queen", "King"];
	
	for (var i = 0; i < 14; i++) {
		if (object.rank == ranks[i]) {
			return i;
		}
	}
	
	return -1;
}

function distFromBase(object, baseRank, direct) {
	var ranks = ["Joker", "Ace", "2", "3", "4", "5", "6", "7", "8",
		"9", "10", "Jack", "Queen", "King"];
		
	interRank = [0, 0];
	
	for (var i = 0; i < 14; i++) {
		if (object.rank == ranks[i]) {
			if (direct > 0) {
				interRank[0] = i;
			} else {
				interRank[1] = i;
			}
		}
		
		if (baseRank == ranks[i]) {
			if (direct > 0) {
				interRank[1] = i;
			} else {
				interRank[0] = i;
			}
		}
	}
	
	return (interRank[0] - interRank[1] + 13) % 13;
}

function buildWrap(objA, objB) {
	return (objA.rank == "Ace" && objB.rank == "King");
}

function jokerInvolved(objA, objB) {
	return (objA.rank == "Joker" || objB.rank == "Joker");
}

function shuffleDeck(decks) {
	passField = document.getElementById("password");
	bestCasual = 0;
	var assignCard = 0;

	playDeck.shuffle();
	seedPassword = "";

	do {
		seedSlot[assignCard] = playDeck.dealCard();
		seedPassword += seedSlot[assignCard].passValue();
		
		assignCard++;
	} while (playDeck.cards.length > 0);
		
	if (passField) {
		passField.value = seedPassword;
	}
}

//Reads the password and (if valid) seeds the shuffle accordingly
function readPass(numDecks) {
	var suitIndex, rankIndex, internalIndex, startChar, cardCounts, passwordValid;
	passField = document.getElementById("password");
	
	cardCounts = [];
	seedPassword = passField.value;
	passwordValid = true;
	
	if (preferDeckId == -1) {
		shuffleID -= numDecks;
	}

	for (var i = 0; i < 54; i++) {
		cardCounts[i] = 0;
	}
	
	var maxCards = ((13-excludeRanks.length)*(4-excludeSuits.length) + totalJokers)*numDecks;
	
	for (var k = 0; k < maxCards; k++) {
		startChar = k*2;
	
		internalIndex = 0;
		suitIndex = seedPassword.substring(startChar,startChar+1);
		rankIndex = seedPassword.substring(startChar+1,startChar+2);
		if (typeof seedSlot[k] === "undefined") {
			seedSlot[k] = playDeck.createEmptyCard();
		}
		
		if (suitIndex == "S") {
			seedSlot[k].suit = "Spade";
		} else if (suitIndex == "H") {
			seedSlot[k].suit = "Heart";
		} else if (suitIndex == "D") {
			seedSlot[k].suit = "Diamond";
		} else if (suitIndex == "C") {
			seedSlot[k].suit = "Club";
		} else if (suitIndex == "B") {
			seedSlot[k].suit = "Black";
		} else if (suitIndex == "R") {
			seedSlot[k].suit = "Red";
		} else {
			passwordValid = false;
			break;
		}
		
		if (rankIndex == "O") {
			seedSlot[k].rank = "Joker";
			if (suitIndex == "B") {
				internalIndex = 53;
				if (++cardCounts[internalIndex] > useJokers[0]*numDecks) {
					passwordValid = false;
					break;
				}
			} else if (suitIndex == "R") {
				internalIndex = 54;
				if (++cardCounts[internalIndex] > useJokers[1]*numDecks) {
					passwordValid = false;
					break;
				}
			} else {
				passwordValid = false;
				break;
			}
		} else if (rankIndex == "A") {
			seedSlot[k].rank = "Ace";
		} else if (rankIndex == "T") {
			seedSlot[k].rank = "10";
		} else if (rankIndex == "J") {
			seedSlot[k].rank = "Jack";
		} else if (rankIndex == "Q") {
			seedSlot[k].rank = "Queen";
		} else if (rankIndex == "K") {
			seedSlot[k].rank = "King";
		} else if (rankIndex >= 2 && rankIndex <= 9) {
			seedSlot[k].rank = rankIndex;
		} else {
			passwordValid = false;
			break;
		}
		
		seedSlot[k].deckID = shuffleID;
		
		if (internalIndex == 0) {
			if (suitIndex == "B" || suitIndex == "R") {
				passwordValid = false;
				break;
			} else {
				internalIndex = getSuit(seedSlot[k]) * 13 + getRank(seedSlot[k]);
			}
			
			if (++cardCounts[internalIndex] > numDecks) {
				passwordValid = false;
				break;
			}
		}
	}
	
	if (preferDeckId == -1) {
		shuffleID++;
	}
	
	return passwordValid;
}

function assignSeedCard() {
	return seedSlot[cardsDealt++];
}

function checkNextCard() {
	return seedSlot[cardsDealt];
}

//Series Challenge functions
function loadSeriesFile() {
	var passField = document.getElementById("password");
	
	if (getStorage("cssolSeries")) {
		seriesElements = getStorage("cssolSeries").split("~");
		
		if (seriesElements.length >= 3) {
			seriesDiff = parseInt(seriesElements[0].charAt(0));
			seriesGame = parseInt(seriesElements[0].charAt(1));
			seriesLives = parseInt(seriesElements[0].charAt(2));
			
			seriesSeason = parseInt(seriesElements[1]);
			seriesScore = parseInt(seriesElements[2]);
			seriesPassword = seriesElements[3];
		} else if (seriesElements.length >= 2) {
			seriesDiff = parseInt(seriesElements[0].charAt(0));
			seriesGame = parseInt(seriesElements[0].charAt(1));
			seriesLives = parseInt(seriesElements[0].charAt(2));
			
			seriesSeason = 1;
			seriesScore = parseInt(seriesElements[1]);
			seriesPassword = seriesElements[2];
		} else {
			seriesGame = 0;
			seriesLives = 0;
		}
		
		if (passField) {
			passField.value = seriesPassword;
		}
	} else {
		seriesElements = null;
		seriesGame = 0;
	}
}

function readSeriesStats(detailedStats) {
	detailFrags = detailedStats.split("~");
	var moneyWon = Math.max(parseInt(detailFrags[0]) * parseInt(detailFrags[1]) + parseInt(detailFrags[2]) - parseInt(detailFrags[3]), 0);
	
	alert("Cards secured: "+detailFrags[0]+
		"\nLives multiplier: x"+detailFrags[1]+
		"\nSolve bonus: +$"+detailFrags[2]+
		"\nUndo penalty: -$"+detailFrags[3]+
		"\n------------------------------"+
		"\nTotal game winnings: $"+moneyWon);
}

function saveSeriesFile(gameWon) {
	var passField = document.getElementById("password");
	var resButton = document.getElementById("restartGame");
	
	var seriesFields = [document.getElementById("seriesSkill"),document.getElementById("seriesScore"),document.getElementById("seriesLives"),document.getElementById("livesDisp")];
	
	if (gameWon) {
		var winBonus = 0;
		var cardsMod = -handicapCards;
		switch (seriesGame) {
			case 2:
				if (seriesSeason < 3 || seriesSeason > 6) {
					winBonus = 128;
				} else if (seriesSeason < 5) {
					winBonus = 52;
				}
				break;
			case 3:
				if (seriesSeason == 1) {
					winBonus = 268;
				} else if (seriesSeason == 2) {
					winBonus = 248;
				} else if (seriesSeason == 3 || seriesSeason == 4) {
					winBonus = 64;
				} else if (seriesSeason == 5 || seriesSeason == 6) {
					winBonus = 168;
				} else if (seriesSeason == 7) {
					winBonus = 333;
				} else if (seriesSeason == 8) {
					winBonus = 416;
				}
				break;
		}
		
		if (seriesDiff == 4) {
			seriesLives = seriesGame + 2;
		}
		
		var undoPenalty = undoCount * (seriesDiff - 1);
		
		seriesPassword = "";
		seriesScore += Math.max((solGame.casualScore + cardsMod) * seriesLives + winBonus - undoPenalty,0);
		
		genStatsLink = (solGame.casualScore + cardsMod).toString()+"~"+seriesLives+"~"+winBonus+"~"+undoPenalty;
		
		if (++seriesGame <= 3) {
			switch (seriesDiff) {
				case 3:
					seriesLives++;
					break;
				case 4:
					seriesLives = 1;
					break;
				default:
					seriesLives = 2 + seriesGame;
					break;
			}
		} else if (seriesDiff == 4) {
			seriesLives = 1;
		}
		
		resButton.disabled = true;
	} else if (passField) {
		seriesPassword = passField.value;
	}
	
	if (seriesFields[0]) {
		var skillName;
		switch (seriesDiff) {
			case 1:
				skillName = "Casual";
				break;
			case 2:
				skillName = "Regular";
				break;
			case 3:
				skillName = "Fanatic";
				break;
			case 4:
				skillName = "Hardcore";
				break;
			default:
				skillName = "???";
				break;
		}
		seriesFields[0].innerHTML = skillName;
		
		if (seriesFields[3] && seriesDiff == 1) {
			seriesFields[3].style.display = "none";
		}
	}
	if (seriesFields[1]) {
		seriesFields[1].innerHTML = seriesScore;
	}
	if (seriesFields[2]) {
		seriesFields[2].innerHTML = seriesLives;
	}
	buildSaveStr = seriesDiff.toString()+seriesGame+seriesLives+"~"+seriesSeason+"~"+seriesScore+"~"+seriesPassword;
	
	if (seriesGame <= 3) {
		setStorage("cssolSeries",buildSaveStr);
	} else {
		deleteSeriesFile();
	}
}

function deleteSeriesFile() {
	setStorage("cssolSeries",null);
}

//Storage management
function setStorage(sName, sValue) {
	if (typeof(Storage) !== "undefined") {
		localStorage.setItem(sName, sValue);
	} else {
		var targetDate = new Date();
		targetDate.setTime(targetDate.getTime() + (360*24*60*60*1000));
		
		setCookie(sName, sValue, targetDate, "/");
	}
}

function getStorage(sName) {
	if (typeof(Storage) !== "undefined") {
		return localStorage.getItem(sName);
	} else {
		return getCookie(sName);
	}
}

//Cookie management - Fallback for older browsers
function writeDateString(dateObj) {

	var monthName = ["Jan", "Feb", "Mar", "Apr", "May",
		"Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
	
	var thisMonth = dateObj.getMonth();
	var thisYear = dateObj.getFullYear();

	return monthName[thisMonth] + " " + dateObj.getDate() + ", " + thisYear;
}

function setCookie(cName, cValue, expDate, cPath, cDomain, cSecure) {
	if (cName && cValue != "") {
		var cString = cName + "=" + encodeURI(cValue) + ";samesite=lax";
		cString += (expDate ? ";expires=" + expDate.toUTCString(): "");
		cString += (cPath ? ";path=" + cPath : "");
		cString += (cDomain ? ";domain=" + cDomain : "");
		cString += (cSecure ? ";secure" : "");
		document.cookie = cString;
	}
}

function getCookie(cName) {
	if (document.cookie) {
		var cookies = document.cookie.split("; ");
		for (var i = 0; i < cookies.length; i++) {
			if (cookies[i].split("=")[0] == cName) {
				return decodeURI(cookies[i].split("=")[1]);
			}
		}
	}
}
