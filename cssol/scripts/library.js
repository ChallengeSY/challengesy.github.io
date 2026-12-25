skillBalance = ["Luck only", "Strongly favors luck", "Favors luck",
	"Slightly favors luck", "Even balance", "Slightly favors skill",
	"Favors skill", "Strongly favors skill", "Skill only"];

gameLibrary = [];
excludeCt = gameLibrary.length;
extraVariants = 0;
fetchCooldown = 0;

function initLib() {
	var gameCts = [gameLibrary.length - excludeCt, gameLibrary.length - excludeCt + extraVariants];
	document.getElementById("gameCount").innerHTML = gameCts[0] + "-" + gameCts[1];
	
	fetchStats();
	fetchHandle = setInterval(fetchStats, 10000);
}

function fetchStats() {
	// This function is reserved for a database
	if (fetchCooldown > 0) {
		fetchCooldown--;
	} else if (connectDb) {
		if (window.XMLHttpRequest) {
			//Code for modern browsers
			logRequest = new XMLHttpRequest();
		} else {
			//Legacy code, for ancient IE versions 5 and 6
			logRequest = new ActiveXObject("Microsoft.XMLHTTP");
		}

		logRequest.open("GET","scripts/fetchStats.php",true);
		logRequest.setRequestHeader("Content-Type", "application/json");
		logRequest.send();
		
		logRequest.onreadystatechange = function() {
			if (logRequest.readyState === 4) {
				if (logRequest.status==200) {
					var jsonFile = JSON.parse(logRequest.response).stats;

					for (var t = 0; t < jsonFile.length; t++) {
						var baseId = jsonFile[t].game;
						
						setStatObj(baseId+"W",jsonFile[t].wins);
						setStatObj(baseId+"G",jsonFile[t].plays);
						if (jsonFile[t].plays > 0) {
							setStatObj(baseId+"P",(jsonFile[t].wins/jsonFile[t].plays*100).toFixed(1));
						}
						if (jsonFile[t].bestTime != null) {
							setStatObj(baseId+"T",getDealTime(jsonFile[t].bestTime));
							setStatObj(baseId+"M",jsonFile[t].bestMoves);
						}
					}
					
					fetchCooldown = Math.floor(Math.random()*60) + 59;
				} else {
					console.error("Error "+logRequest.status+" trying to fetch stats");
					clearInterval(fetchHandle);
				}
			}
		}
	} else {
		// No sense in setting an interval for a meaningless function and no database
		clearInterval(fetchHandle);
	}
}

function setStatObj(objId, newVal) {
	var findObj = document.getElementById(objId);
	if (findObj) {
		findObj.innerHTML = newVal;
	}
}

function openMenu(submenu) {
	var subMenuArray = ['quick', 'free', 'series'];
	
	for (i = 0; i < subMenuArray.length; i++) {
		if (submenu == subMenuArray[i]) {
			document.getElementById(subMenuArray[i]).style.display = "";
		} else {
			document.getElementById(subMenuArray[i]).style.display = "none";
		}
	}
	
	if (submenu == "series") {
		var saveInfo = document.getElementById("seriesSav");
		loadSeriesFile();
		
		if (!seriesElements || seriesElements.length < 2) {
			saveInfo.innerHTML = "<button class=\"interact\" disabled=\"disabled\" title=\"There is no saved series to resume\">Resume series</button>";
		} else {
			var skillLevels = ["Casual", "Regular", "Fanatic", "Hardcore"];
			var gamePool = [["Klondike", "Yukon", "Raglan"],
				["Klondike", "Baker's Dozen", "Chelicera"],
				["FreeCell", "Rushdike", "Tarantula"],
				["KingCell", "Queensland", "Napoleon's Exile"],
				["Westcliff", "Courtyard", "Northwest Territory"],
				["Fourteen Out", "Black Widow", "Seahaven Towers"],
				["Klondike", "Yukon", "Relaxed Golf"],
				["Westcliff", "Relaxed Thieves", "Parallel XV"]];
			
			if (seriesGame < 1 || seriesGame > 3 || seriesLives <= 0) {
				saveInfo.innerHTML = "<button class=\"interact\" disabled=\"disabled\" title=\"There is no saved series to resume\">Resume series</button>";
			} else {
				var gameName;
				try {
					gameName = gamePool[seriesSeason-1][seriesGame-1];
				} catch(err) {
					console.warn("Game not found. Falling back to default value");
					gameName = "(Season "+seriesSeason+" Game "+seriesGame+")";
				}
			
				var saveData = "Skill Level: "+skillLevels[seriesDiff-1]+"\nGame: "+gameName+"\nLives: "+seriesLives+"\nScore: "+seriesScore;
				saveInfo.innerHTML = "<a href=\"series/\" class=\"interact\" title=\""+saveData+"\">Resume series</button>";
			}
		}
	}
}

function writeHeader(namee, toggleLink, ruleSummary) {
	var numCols = (connectDb ? 8 : 6);
	
	if (toggleLink != "klondike") {
		document.write("</tbody>");
	}
	document.write("<tr style=\"font-size: 125%\">");
	document.write("<td colspan=\""+numCols+"\"><a href=\"javascript:toggleList('"+toggleLink+"')\">"+namee+"</a></td>");
	document.write("</tr>");
	document.write("<tbody id=\""+toggleLink+"\" style=\"display: none;\">");
	if (ruleSummary) {
		document.write("<tr>");
		document.write("<td colspan=\""+numCols+"\">" + ruleSummary + "</td>");
		document.write("</tr>");
	}
}

function toggleList(namee) {
	findObj = document.getElementById(namee);
	
	if (findObj.style.display == "none") {
		findObj.style.display = "";
	} else {
		findObj.style.display = "none";
	}
}

function writeRow(namee, winRateT, decks, skill, redeals, playLink, statFile) {
	var skillMeter = skill * 15 - 10;
	var rightEdges = (skillMeter >= 125 ? 3 : 0);

	document.write("<tr>");
	document.write("<td>"+namee+"</td>"); // Name
	document.write("<td>"+winRateT+"</td>"); // Theoretical win rate
	document.write("<td>"+decks+"</td>"); // Number of decks
	document.write("<td title=\""+skillBalance[skill-1]+"\"><div style=\"width: "+skillMeter+"px; height: 16px; background: white; border-radius: 3px "+rightEdges+"px "+rightEdges+"px 3px;\"></div></td>"); // Skill balance
	document.write("<td>"+redeals+"</td>"); // Number of redeals
	if (playLink) {
		var linkParts = playLink.split("?");
		if (connectDb) {
			// These columns are reserved for a database
			var gameId = linkParts[0];
			
			if (statFile) {
				gameId = statFile;
			}
			
			// Number of wins and plays
			document.write("<td><span id=\""+gameId+"W\">0</span> / <span id=\""+gameId+"G\">0</span> (<span id=\""+gameId+"P\">--</span>%)</td>");
			
			// Best Time and Best Moves
			document.write("<td><span id=\""+gameId+"T\">--:--</span> / <span id=\""+gameId+"M\">&infin;</span></td>");
		}
		
		if (linkParts.length < 2) {
			document.write("<td style=\"font-size: 125%;\"><a class=\"interact\" href=\"games/"+linkParts[0]+"."+webExt+"\">Play</a></td>");
			var ticketCt = Math.max((4 - parseInt(decks)) * 5,(5 - parseInt(decks)) * 2 + 1);
			if (linkParts[0] == "agnesSorel") {
				ticketCt = 0; // Exclude this game from the random feature
			} else if (skill < 2) {
				// Treat Luck only games as if they were 4-deck games, if they didn't already have that many decks
				ticketCt = Math.min(ticketCt, 5);
			}
			
			gameLibrary.push({game: linkParts[0], weight: ticketCt});
		} else {
			document.write("<td style=\"font-size: 125%;\"><a class=\"interact\" href=\"games/"+linkParts[0]+"."+webExt+"?"+linkParts[1]+"\">Play</a></td>");
			extraVariants++;
		}
	}
	document.write("</tr>");
}

function replaceConfirmation() {
	if (!seriesElements || seriesElements.length < 2 || seriesGame < 1 || seriesGame > 3 || seriesLives <= 0) {
		return true;
	}
	
	return confirm("Warning! This will replace your existing saved series. Proceed anyway?");
}

function getRandomGame() {
	var totalWeight = 0;
	
	for (var g = 0; g < gameLibrary.length; g++) {
		totalWeight += gameLibrary[g].weight;
	}
	
	var getTicket = Math.floor(Math.random() * totalWeight);
	var ticketsLeft = getTicket;
	
	for (var d = 0; d < gameLibrary.length; d++) {
		if (ticketsLeft >= gameLibrary[d].weight) {
			ticketsLeft -= gameLibrary[d].weight;
		} else {
			self.location = "games/"+gameLibrary[d].game+"."+webExt;
			break;
		}
	}
}
