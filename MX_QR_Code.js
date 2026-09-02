/*
 * MX_QR_Code.js — Mitraphix QR Code Generator for Adobe Illustrator
 * Pure ExtendScript QR engine + ScriptUI dialog + vector renderer.
 * (c) Mitraphix Creations
 */
(function () {

// =====================================================================
//  CORE QR ENGINE (Standard-Compliant)
// =====================================================================
function QR8bitByte(data) {
		this.mode = QRMode.MODE_8BIT_BYTE;
		this.data = data;
		this.parsedData = [];

		// Added to support UTF-8 Characters
		for (var i = 0, l = this.data.length; i < l; i++) {
			var byteArray = [];
			var code = this.data.charCodeAt(i);

			if (code > 0x10000) {
				byteArray[0] = 0xF0 | ((code & 0x1C0000) >>> 18);
				byteArray[1] = 0x80 | ((code & 0x3F000) >>> 12);
				byteArray[2] = 0x80 | ((code & 0xFC0) >>> 6);
				byteArray[3] = 0x80 | (code & 0x3F);
			} else if (code > 0x800) {
				byteArray[0] = 0xE0 | ((code & 0xF000) >>> 12);
				byteArray[1] = 0x80 | ((code & 0xFC0) >>> 6);
				byteArray[2] = 0x80 | (code & 0x3F);
			} else if (code > 0x80) {
				byteArray[0] = 0xC0 | ((code & 0x7C0) >>> 6);
				byteArray[1] = 0x80 | (code & 0x3F);
			} else {
				byteArray[0] = code;
			}

			this.parsedData.push(byteArray);
		}

		this.parsedData = Array.prototype.concat.apply([], this.parsedData);

		if (this.parsedData.length != this.data.length) {
			this.parsedData.unshift(191);
			this.parsedData.unshift(187);
			this.parsedData.unshift(239);
		}
	}

	QR8bitByte.prototype = {
		getLength: function (buffer) {
			return this.parsedData.length;
		},
		write: function (buffer) {
			for (var i = 0, l = this.parsedData.length; i < l; i++) {
				buffer.put(this.parsedData[i], 8);
			}
		}
	};

	function QRCodeModel(typeNumber, errorCorrectLevel) {
		this.typeNumber = typeNumber;
		this.errorCorrectLevel = errorCorrectLevel;
		this.modules = null;
		this.moduleCount = 0;
		this.dataCache = null;
		this.dataList = [];
	}

	QRCodeModel.prototype={addData:function(data){var newData=(typeof data==="string")?new QR8bitByte(data):data;this.dataList.push(newData);this.dataCache=null;},isDark:function(row,col){if(row<0||this.moduleCount<=row||col<0||this.moduleCount<=col){throw new Error(row+","+col);}
	return this.modules[row][col];},getModuleCount:function(){return this.moduleCount;},make:function(){this.makeImpl(false,this.getBestMaskPattern());},makeImpl:function(test,maskPattern){this.moduleCount=this.typeNumber*4+17;this.modules=new Array(this.moduleCount);for(var row=0;row<this.moduleCount;row++){this.modules[row]=new Array(this.moduleCount);for(var col=0;col<this.moduleCount;col++){this.modules[row][col]=null;}}
	this.setupPositionProbePattern(0,0);this.setupPositionProbePattern(this.moduleCount-7,0);this.setupPositionProbePattern(0,this.moduleCount-7);this.setupPositionAdjustPattern();this.setupTimingPattern();this.setupTypeInfo(test,maskPattern);if(this.typeNumber>=7){this.setupTypeNumber(test);}
	if(this.dataCache==null){this.dataCache=QRCodeModel.createData(this.typeNumber,this.errorCorrectLevel,this.dataList);}
	this.mapData(this.dataCache,maskPattern);},setupPositionProbePattern:function(row,col){for(var r=-1;r<=7;r++){if(row+r<=-1||this.moduleCount<=row+r)continue;for(var c=-1;c<=7;c++){if(col+c<=-1||this.moduleCount<=col+c)continue;if((0<=r&&r<=6&&(c==0||c==6))||(0<=c&&c<=6&&(r==0||r==6))||(2<=r&&r<=4&&2<=c&&c<=4)){this.modules[row+r][col+c]=true;}else{this.modules[row+r][col+c]=false;}}}},getBestMaskPattern:function(){var minLostPoint=0;var pattern=0;for(var i=0;i<8;i++){this.makeImpl(true,i);var lostPoint=QRUtil.getLostPoint(this);if(i==0||minLostPoint>lostPoint){minLostPoint=lostPoint;pattern=i;}}
	return pattern;},createMovieClip:function(target_mc,instance_name,depth){var qr_mc=target_mc.createEmptyMovieClip(instance_name,depth);var cs=1;this.make();for(var row=0;row<this.modules.length;row++){var y=row*cs;for(var col=0;col<this.modules[row].length;col++){var x=col*cs;var dark=this.modules[row][col];if(dark){qr_mc.beginFill(0,100);qr_mc.moveTo(x,y);qr_mc.lineTo(x+cs,y);qr_mc.lineTo(x+cs,y+cs);qr_mc.lineTo(x,y+cs);qr_mc.endFill();}}}
	return qr_mc;},setupTimingPattern:function(){for(var r=8;r<this.moduleCount-8;r++){if(this.modules[r][6]!=null){continue;}
	this.modules[r][6]=(r%2==0);}
	for(var c=8;c<this.moduleCount-8;c++){if(this.modules[6][c]!=null){continue;}
	this.modules[6][c]=(c%2==0);}},setupPositionAdjustPattern:function(){var pos=QRUtil.getPatternPosition(this.typeNumber);for(var i=0;i<pos.length;i++){for(var j=0;j<pos.length;j++){var row=pos[i];var col=pos[j];if(this.modules[row][col]!=null){continue;}
	for(var r=-2;r<=2;r++){for(var c=-2;c<=2;c++){if(r==-2||r==2||c==-2||c==2||(r==0&&c==0)){this.modules[row+r][col+c]=true;}else{this.modules[row+r][col+c]=false;}}}}}},setupTypeNumber:function(test){var bits=QRUtil.getBCHTypeNumber(this.typeNumber);for(var i=0;i<18;i++){var mod=(!test&&((bits>>i)&1)==1);this.modules[Math.floor(i/3)][i%3+this.moduleCount-8-3]=mod;}
	for(var i=0;i<18;i++){var mod=(!test&&((bits>>i)&1)==1);this.modules[i%3+this.moduleCount-8-3][Math.floor(i/3)]=mod;}},setupTypeInfo:function(test,maskPattern){var data=(this.errorCorrectLevel<<3)|maskPattern;var bits=QRUtil.getBCHTypeInfo(data);for(var i=0;i<15;i++){var mod=(!test&&((bits>>i)&1)==1);if(i<6){this.modules[i][8]=mod;}else if(i<8){this.modules[i+1][8]=mod;}else{this.modules[this.moduleCount-15+i][8]=mod;}}
	for(var i=0;i<15;i++){var mod=(!test&&((bits>>i)&1)==1);if(i<8){this.modules[8][this.moduleCount-i-1]=mod;}else if(i<9){this.modules[8][15-i-1+1]=mod;}else{this.modules[8][15-i-1]=mod;}}
	this.modules[this.moduleCount-8][8]=(!test);},mapData:function(data,maskPattern){var inc=-1;var row=this.moduleCount-1;var bitIndex=7;var byteIndex=0;for(var col=this.moduleCount-1;col>0;col-=2){if(col==6)col--;while(true){for(var c=0;c<2;c++){if(this.modules[row][col-c]==null){var dark=false;if(byteIndex<data.length){dark=(((data[byteIndex]>>>bitIndex)&1)==1);}
	var mask=QRUtil.getMask(maskPattern,row,col-c);if(mask){dark=!dark;}
	this.modules[row][col-c]=dark;bitIndex--;if(bitIndex==-1){byteIndex++;bitIndex=7;}}}
	row+=inc;if(row<0||this.moduleCount<=row){row-=inc;inc=-inc;break;}}}}};QRCodeModel.PAD0=0xEC;QRCodeModel.PAD1=0x11;QRCodeModel.createData=function(typeNumber,errorCorrectLevel,dataList){var rsBlocks=QRRSBlock.getRSBlocks(typeNumber,errorCorrectLevel);var buffer=new QRBitBuffer();for(var i=0;i<dataList.length;i++){var data=dataList[i];buffer.put(data.mode,4);buffer.put(data.getLength(),QRUtil.getLengthInBits(data.mode,typeNumber));data.write(buffer);}
	var totalDataCount=0;for(var i=0;i<rsBlocks.length;i++){totalDataCount+=rsBlocks[i].dataCount;}
	if(buffer.getLengthInBits()>totalDataCount*8){throw new Error("code length overflow. ("
	+buffer.getLengthInBits()
	+">"
	+totalDataCount*8
	+")");}
	if(buffer.getLengthInBits()+4<=totalDataCount*8){buffer.put(0,4);}
	while(buffer.getLengthInBits()%8!=0){buffer.putBit(false);}
	while(true){if(buffer.getLengthInBits()>=totalDataCount*8){break;}
	buffer.put(QRCodeModel.PAD0,8);if(buffer.getLengthInBits()>=totalDataCount*8){break;}
	buffer.put(QRCodeModel.PAD1,8);}
	return QRCodeModel.createBytes(buffer,rsBlocks);};QRCodeModel.createBytes=function(buffer,rsBlocks){var offset=0;var maxDcCount=0;var maxEcCount=0;var dcdata=new Array(rsBlocks.length);var ecdata=new Array(rsBlocks.length);for(var r=0;r<rsBlocks.length;r++){var dcCount=rsBlocks[r].dataCount;var ecCount=rsBlocks[r].totalCount-dcCount;maxDcCount=Math.max(maxDcCount,dcCount);maxEcCount=Math.max(maxEcCount,ecCount);dcdata[r]=new Array(dcCount);for(var i=0;i<dcdata[r].length;i++){dcdata[r][i]=0xff&buffer.buffer[i+offset];}
	offset+=dcCount;var rsPoly=QRUtil.getErrorCorrectPolynomial(ecCount);var rawPoly=new QRPolynomial(dcdata[r],rsPoly.getLength()-1);var modPoly=rawPoly.mod(rsPoly);ecdata[r]=new Array(rsPoly.getLength()-1);for(var i=0;i<ecdata[r].length;i++){var modIndex=i+modPoly.getLength()-ecdata[r].length;ecdata[r][i]=(modIndex>=0)?modPoly.get(modIndex):0;}}
	var totalCodeCount=0;for(var i=0;i<rsBlocks.length;i++){totalCodeCount+=rsBlocks[i].totalCount;}
	var data=new Array(totalCodeCount);var index=0;for(var i=0;i<maxDcCount;i++){for(var r=0;r<rsBlocks.length;r++){if(i<dcdata[r].length){data[index++]=dcdata[r][i];}}}
	for(var i=0;i<maxEcCount;i++){for(var r=0;r<rsBlocks.length;r++){if(i<ecdata[r].length){data[index++]=ecdata[r][i];}}}
	return data;};var QRMode={MODE_NUMBER:1<<0,MODE_ALPHA_NUM:1<<1,MODE_8BIT_BYTE:1<<2,MODE_KANJI:1<<3};var QRErrorCorrectLevel={L:1,M:0,Q:3,H:2};var QRMaskPattern={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var QRUtil={PATTERN_POSITION_TABLE:[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],G15:(1<<10)|(1<<8)|(1<<5)|(1<<4)|(1<<2)|(1<<1)|(1<<0),G18:(1<<12)|(1<<11)|(1<<10)|(1<<9)|(1<<8)|(1<<5)|(1<<2)|(1<<0),G15_MASK:(1<<14)|(1<<12)|(1<<10)|(1<<4)|(1<<1),getBCHTypeInfo:function(data){var d=data<<10;while(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(QRUtil.G15)>=0){d^=(QRUtil.G15<<(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(QRUtil.G15)));}
	return((data<<10)|d)^QRUtil.G15_MASK;},getBCHTypeNumber:function(data){var d=data<<12;while(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(QRUtil.G18)>=0){d^=(QRUtil.G18<<(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(QRUtil.G18)));}
	return(data<<12)|d;},getBCHDigit:function(data){var digit=0;while(data!=0){digit++;data>>>=1;}
	return digit;},getPatternPosition:function(typeNumber){return QRUtil.PATTERN_POSITION_TABLE[typeNumber-1];},getMask:function(maskPattern,i,j){switch(maskPattern){case QRMaskPattern.PATTERN000:return(i+j)%2==0;case QRMaskPattern.PATTERN001:return i%2==0;case QRMaskPattern.PATTERN010:return j%3==0;case QRMaskPattern.PATTERN011:return(i+j)%3==0;case QRMaskPattern.PATTERN100:return(Math.floor(i/2)+Math.floor(j/3))%2==0;case QRMaskPattern.PATTERN101:return(i*j)%2+(i*j)%3==0;case QRMaskPattern.PATTERN110:return((i*j)%2+(i*j)%3)%2==0;case QRMaskPattern.PATTERN111:return((i*j)%3+(i+j)%2)%2==0;default:throw new Error("bad maskPattern:"+maskPattern);}},getErrorCorrectPolynomial:function(errorCorrectLength){var a=new QRPolynomial([1],0);for(var i=0;i<errorCorrectLength;i++){a=a.multiply(new QRPolynomial([1,QRMath.gexp(i)],0));}
	return a;},getLengthInBits:function(mode,type){if(1<=type&&type<10){switch(mode){case QRMode.MODE_NUMBER:return 10;case QRMode.MODE_ALPHA_NUM:return 9;case QRMode.MODE_8BIT_BYTE:return 8;case QRMode.MODE_KANJI:return 8;default:throw new Error("mode:"+mode);}}else if(type<27){switch(mode){case QRMode.MODE_NUMBER:return 12;case QRMode.MODE_ALPHA_NUM:return 11;case QRMode.MODE_8BIT_BYTE:return 16;case QRMode.MODE_KANJI:return 10;default:throw new Error("mode:"+mode);}}else if(type<41){switch(mode){case QRMode.MODE_NUMBER:return 14;case QRMode.MODE_ALPHA_NUM:return 13;case QRMode.MODE_8BIT_BYTE:return 16;case QRMode.MODE_KANJI:return 12;default:throw new Error("mode:"+mode);}}else{throw new Error("type:"+type);}},getLostPoint:function(qrCode){var moduleCount=qrCode.getModuleCount();var lostPoint=0;for(var row=0;row<moduleCount;row++){for(var col=0;col<moduleCount;col++){var sameCount=0;var dark=qrCode.isDark(row,col);for(var r=-1;r<=1;r++){if(row+r<0||moduleCount<=row+r){continue;}
	for(var c=-1;c<=1;c++){if(col+c<0||moduleCount<=col+c){continue;}
	if(r==0&&c==0){continue;}
	if(dark==qrCode.isDark(row+r,col+c)){sameCount++;}}}
	if(sameCount>5){lostPoint+=(3+sameCount-5);}}}
	for(var row=0;row<moduleCount-1;row++){for(var col=0;col<moduleCount-1;col++){var count=0;if(qrCode.isDark(row,col))count++;if(qrCode.isDark(row+1,col))count++;if(qrCode.isDark(row,col+1))count++;if(qrCode.isDark(row+1,col+1))count++;if(count==0||count==4){lostPoint+=3;}}}
	for(var row=0;row<moduleCount;row++){for(var col=0;col<moduleCount-6;col++){if(qrCode.isDark(row,col)&&!qrCode.isDark(row,col+1)&&qrCode.isDark(row,col+2)&&qrCode.isDark(row,col+3)&&qrCode.isDark(row,col+4)&&!qrCode.isDark(row,col+5)&&qrCode.isDark(row,col+6)){lostPoint+=40;}}}
	for(var col=0;col<moduleCount;col++){for(var row=0;row<moduleCount-6;row++){if(qrCode.isDark(row,col)&&!qrCode.isDark(row+1,col)&&qrCode.isDark(row+2,col)&&qrCode.isDark(row+3,col)&&qrCode.isDark(row+4,col)&&!qrCode.isDark(row+5,col)&&qrCode.isDark(row+6,col)){lostPoint+=40;}}}
	var darkCount=0;for(var col=0;col<moduleCount;col++){for(var row=0;row<moduleCount;row++){if(qrCode.isDark(row,col)){darkCount++;}}}
	var ratio=Math.abs(100*darkCount/moduleCount/moduleCount-50)/5;lostPoint+=ratio*10;return lostPoint;}};var QRMath={glog:function(n){if(n<1){throw new Error("glog("+n+")");}
	return QRMath.LOG_TABLE[n];},gexp:function(n){while(n<0){n+=255;}
	while(n>=256){n-=255;}
	return QRMath.EXP_TABLE[n];},EXP_TABLE:new Array(256),LOG_TABLE:new Array(256)};for(var i=0;i<8;i++){QRMath.EXP_TABLE[i]=1<<i;}
	for(var i=8;i<256;i++){QRMath.EXP_TABLE[i]=QRMath.EXP_TABLE[i-4]^QRMath.EXP_TABLE[i-5]^QRMath.EXP_TABLE[i-6]^QRMath.EXP_TABLE[i-8];}
	for(var i=0;i<255;i++){QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]]=i;}
	function QRPolynomial(num,shift){if(num.length==undefined){throw new Error(num.length+"/"+shift);}
	var offset=0;while(offset<num.length&&num[offset]==0){offset++;}
	this.num=new Array(num.length-offset+shift);for(var i=0;i<num.length-offset;i++){this.num[i]=num[i+offset];}}
	QRPolynomial.prototype={get:function(index){return this.num[index];},getLength:function(){return this.num.length;},multiply:function(e){var num=new Array(this.getLength()+e.getLength()-1);for(var i=0;i<this.getLength();i++){for(var j=0;j<e.getLength();j++){num[i+j]^=QRMath.gexp(QRMath.glog(this.get(i))+QRMath.glog(e.get(j)));}}
	return new QRPolynomial(num,0);},mod:function(e){if(this.getLength()-e.getLength()<0){return this;}
	var ratio=QRMath.glog(this.get(0))-QRMath.glog(e.get(0));var num=new Array(this.getLength());for(var i=0;i<this.getLength();i++){num[i]=this.get(i);}
	for(var i=0;i<e.getLength();i++){num[i]^=QRMath.gexp(QRMath.glog(e.get(i))+ratio);}
	return new QRPolynomial(num,0).mod(e);}};function QRRSBlock(totalCount,dataCount){this.totalCount=totalCount;this.dataCount=dataCount;}
	QRRSBlock.RS_BLOCK_TABLE=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]];QRRSBlock.getRSBlocks=function(typeNumber,errorCorrectLevel){var rsBlock=QRRSBlock.getRsBlockTable(typeNumber,errorCorrectLevel);if(rsBlock==undefined){throw new Error("bad rs block @ typeNumber:"+typeNumber+"/errorCorrectLevel:"+errorCorrectLevel);}
	var length=rsBlock.length/3;var list=[];for(var i=0;i<length;i++){var count=rsBlock[i*3+0];var totalCount=rsBlock[i*3+1];var dataCount=rsBlock[i*3+2];for(var j=0;j<count;j++){list.push(new QRRSBlock(totalCount,dataCount));}}
	return list;};QRRSBlock.getRsBlockTable=function(typeNumber,errorCorrectLevel){switch(errorCorrectLevel){case QRErrorCorrectLevel.L:return QRRSBlock.RS_BLOCK_TABLE[(typeNumber-1)*4+0];case QRErrorCorrectLevel.M:return QRRSBlock.RS_BLOCK_TABLE[(typeNumber-1)*4+1];case QRErrorCorrectLevel.Q:return QRRSBlock.RS_BLOCK_TABLE[(typeNumber-1)*4+2];case QRErrorCorrectLevel.H:return QRRSBlock.RS_BLOCK_TABLE[(typeNumber-1)*4+3];default:return undefined;}};function QRBitBuffer(){this.buffer=[];this.length=0;}
	QRBitBuffer.prototype={get:function(index){var bufIndex=Math.floor(index/8);return((this.buffer[bufIndex]>>>(7-index%8))&1)==1;},put:function(num,length){for(var i=0;i<length;i++){this.putBit(((num>>>(length-i-1))&1)==1);}},getLengthInBits:function(){return this.length;},putBit:function(bit){var bufIndex=Math.floor(this.length/8);if(this.buffer.length<=bufIndex){this.buffer.push(0);}
	if(bit){this.buffer[bufIndex]|=(0x80>>>(this.length%8));}
	this.length++;}};

function generateQR(text) {
    var err = null;
    for (var ver = 1; ver <= 40; ver++) {
        try {
            var qr = new QRCodeModel(ver, QRErrorCorrectLevel.H);
            qr.addData(new QR8bitByte(text));
            qr.make();
            var mat = [];
            for (var r=0; r<qr.moduleCount; r++) {
                var row = [];
                for (var c=0; c<qr.moduleCount; c++) {
                    row.push(qr.isDark(r, c) ? 1 : 0);
                }
                mat.push(row);
            }
            return { matrix: mat, size: qr.moduleCount, version: ver };
        } catch (e) {
            err = e;
        }
    }
    throw err;
}

// =====================================================================
// 11.  UNIT CONVERSION
// =====================================================================
function toPoints(val, unit) {
    switch (unit) {
        case "mm": return val * 2.834645669;
        case "cm": return val * 28.34645669;
        case "in": return val * 72;
        case "pt": return val;
        case "px": return val;            // Illustrator: 1 px = 1 pt
    }
    return val;
}

// =====================================================================
// 12.  ILLUSTRATOR VECTOR RENDERER
// =====================================================================
function renderQR(qrData, sizePts) {
    if (!qrData) { alert("QR data is null — data may be too long.", "Mitraphix QR Code"); return; }
    if (app.documents.length === 0) { alert("No document open.", "Mitraphix QR Code"); return; }

    var doc = app.activeDocument;
    var mat = qrData.matrix, n = qrData.size;
    var quiet = 4;                       // quiet-zone modules
    var totalMod = n + quiet * 2;
    var modSize = sizePts / totalMod;    // points per module

    var ab = doc.artboards[doc.artboards.getActiveArtboardIndex()];
    var abR = ab.artboardRect;           // [L, T, R, B]
    var cx = (abR[0]+abR[2])/2, cy = (abR[1]+abR[3])/2;

    var originX = cx - sizePts/2;
    var originY = cy + sizePts/2;        // Illustrator Y grows upward

    var grp = doc.groupItems.add();
    grp.name = "MX_QR_Code_v" + qrData.version;

    // 1. white background (quiet zone) at bottom
    var bg = grp.pathItems.rectangle(originY, originX, sizePts, sizePts);
    bg.name = "Background";
    var white = new RGBColor(); white.red=255; white.green=255; white.blue=255;
    bg.fillColor = white;
    bg.stroked = false;

    var black = new RGBColor(); black.red=0; black.green=0; black.blue=0;

    // 2. draw distinct finder patterns in the middle
    var finders = grp.groupItems.add();
    finders.name = "Finders";

    // helper to draw a single finder pattern
    function drawFinder(t, l) {
        var fGrp = finders.groupItems.add();
        fGrp.name = "Finder";
        var r1 = fGrp.pathItems.rectangle(t, l, 7*modSize, modSize);
        r1.fillColor = black; r1.stroked = false;
        var r2 = fGrp.pathItems.rectangle(t - 6*modSize, l, 7*modSize, modSize);
        r2.fillColor = black; r2.stroked = false;
        var r3 = fGrp.pathItems.rectangle(t - modSize, l, modSize, 5*modSize);
        r3.fillColor = black; r3.stroked = false;
        var r4 = fGrp.pathItems.rectangle(t - modSize, l + 6*modSize, modSize, 5*modSize);
        r4.fillColor = black; r4.stroked = false;
        var r5 = fGrp.pathItems.rectangle(t - 2*modSize, l + 2*modSize, 3*modSize, 3*modSize);
        r5.fillColor = black; r5.stroked = false;
    }

    drawFinder(originY - quiet*modSize, originX + quiet*modSize);                             // TL
    drawFinder(originY - quiet*modSize, originX + (quiet+n-7)*modSize);                       // TR
    drawFinder(originY - (quiet+n-7)*modSize, originX + quiet*modSize);                       // BL

    // 3. draw dark modules as rectangles (row-run optimised) inside Modules Group at top
    var modulesGroup = grp.groupItems.add();
    modulesGroup.name = "Modules";

    for (var r = 0; r < n; r++) {
        var c = 0;
        while (c < n) {
            // explicitly skip finder patterns + 1 module separator gap
            var inTL = (r <= 7 && c <= 7);
            var inTR = (r <= 7 && c >= n - 8);
            var inBL = (r >= n - 8 && c <= 7);
            
            if (mat[r][c] === 1 && !inTL && !inTR && !inBL) {
                var runStart = c;
                while (c < n && mat[r][c] === 1 && !(r <= 7 && c <= 7) && !(r <= 7 && c >= n - 8) && !(r >= n - 8 && c <= 7)) {
                    c++;
                }
                var runLen = c - runStart;

                var rx = originX + (quiet + runStart) * modSize;
                var ry = originY - (quiet + r) * modSize;
                var rw = runLen * modSize;
                var rh = modSize;

                var rect = modulesGroup.pathItems.rectangle(ry, rx, rw, rh);
                rect.fillColor = black;
                rect.stroked = false;
            } else {
                c++;
            }
        }
    }

    doc.selection = null;
    grp.selected = true;
}

// =====================================================================
// 13.  vCARD 3.0 BUILDER
// =====================================================================
function buildVCard(f) {
    var L = [];
    L.push("BEGIN:VCARD");
    L.push("VERSION:3.0");
    L.push("N:" + f.ln + ";" + f.fn + ";;;");
    var full = (f.fn && f.ln) ? (f.fn+" "+f.ln) : (f.fn||f.ln);
    L.push("FN:" + full);
    if (f.org)   L.push("ORG:"   + f.org);
    if (f.title) L.push("TITLE:" + f.title);
    if (f.cell)  L.push("TEL;TYPE=cell,voice:" + f.cell);
    if (f.phone) L.push("TEL;TYPE=work,voice:" + f.phone);
    if (f.email) L.push("EMAIL;TYPE=work,internet:" + f.email);
    if (f.url)   L.push("URL:"   + f.url);
    if (f.addr||f.city||f.state||f.zip||f.country)
        L.push("ADR;TYPE=work:;;" + (f.addr||"") + ";" + (f.city||"") + ";" +
               (f.state||"") + ";" + (f.zip||"") + ";" + (f.country||""));
    L.push("END:VCARD");
    return L.join("\n");
}

// =====================================================================
// 14.  ScriptUI DIALOG
// =====================================================================
var dlg = new Window("dialog", "Mitraphix QR Code", [0, 0, 530, 600]);
dlg.center();
dlg.orientation = "column";
dlg.alignChildren = ["fill", "top"];
dlg.margins = [15, 15, 15, 15];

// ---------- tabbed panel (Content only - no Color tab) ----------
var tpanel = dlg.add("tabbedpanel");
tpanel.preferredSize = [500, 490]; // strictly bound height
tpanel.alignChildren = ["fill", "top"];

var tab = tpanel.add("tab", undefined, "Content");
tab.orientation = "column";
tab.alignChildren = ["fill", "top"];
tab.margins = [15,15,15,15];
tab.spacing = 12;

// ---------- Size + Unit row (top) ----------
var sizeRow = tab.add("group");
sizeRow.orientation = "row";
sizeRow.alignChildren = ["left", "center"];
sizeRow.add("statictext", undefined, "Size:");
var sizeInput = sizeRow.add("edittext", undefined, "2");
sizeInput.preferredSize = [80, 25];
sizeRow.add("statictext", undefined, "Unit:");
var unitDrop = sizeRow.add("dropdownlist", undefined, ["px","mm","cm","in","pt"]);
unitDrop.selection = 3;

// ---------- Type dropdown ----------
var typeRow = tab.add("group");
typeRow.orientation = "row";
typeRow.alignChildren = ["left", "center"];
typeRow.add("statictext", undefined, "Type:");
var typeDrop = typeRow.add("dropdownlist", undefined,
    ["Plain Text","Text Message","Email","Business Card","Web Hyperlink"]);
typeDrop.preferredSize = [170,25];
typeDrop.selection = 0;

// ---------- stacked dynamic panels ----------
var stack = tab.add("group");
stack.orientation = "stack";
stack.alignChildren = ["fill","top"];
stack.preferredSize = [460,330]; // strictly bound stack height

// helper: labelled single-line field
function addFld(p, lbl) {
    p.add("statictext",undefined,lbl).alignment=["left","top"];
    var f = p.add("edittext",undefined,"");
    f.preferredSize=[440,25];
    return f;
}
// helper: labelled multiline field
function addMLFld(p, lbl, h) {
    p.add("statictext",undefined,lbl).alignment=["left","top"];
    var f = p.add("edittext",undefined,"",{multiline:true,scrolling:true});
    f.preferredSize=[440,h||180];
    return f;
}

// Panel 0 - Plain Text
var p0 = stack.add("group"); p0.orientation="column"; p0.alignChildren=["left","top"]; p0.alignment=["left","top"];
var ptContent = addMLFld(p0,"Content:", 200);

// Panel 1 - Text Message
var p1 = stack.add("group"); p1.orientation="column"; p1.alignChildren=["left","top"]; p1.alignment=["left","top"];
var tmPhone = addFld(p1,"Phone Number:");
var tmMsg = addMLFld(p1,"Message:",140);
var hg = p1.add("group"); hg.alignment=["right","top"];
hg.add("statictext",undefined,"Max 165 Characters");

// Panel 2 - Email
var p2 = stack.add("group"); p2.orientation="column"; p2.alignChildren=["left","top"]; p2.alignment=["left","top"];
var emAddr = addFld(p2,"Email Address:");
var emSubj = addFld(p2,"Subject:");
var emBody = addMLFld(p2,"Message:",110);

// Panel 3 — Business Card (2-column layout)
var p3 = stack.add("group"); p3.orientation="column"; p3.alignChildren=["left","top"]; p3.alignment=["left","top"]; p3.spacing=2;

function addBizRow(parent, ll, rl) {
    var row=parent.add("group"); row.orientation="row"; row.alignChildren=["left","top"]; row.alignment=["left","top"]; row.spacing=14;
    var lc=row.add("group"); lc.orientation="column"; lc.alignChildren=["left","top"]; lc.preferredSize=[220,44];
    lc.add("statictext",undefined,ll).alignment=["left","top"];
    var lf=lc.add("edittext",undefined,""); lf.alignment=["left","top"]; lf.preferredSize=[210,25];
    var rf=null;
    if (rl) {
        var rc=row.add("group"); rc.orientation="column"; rc.alignChildren=["left","top"]; rc.preferredSize=[220,44];
        rc.add("statictext",undefined,rl).alignment=["left","top"];
        rf=rc.add("edittext",undefined,""); rf.alignment=["left","top"]; rf.preferredSize=[210,25];
    }
    return {l:lf, r:rf};
}

var br1=addBizRow(p3,"First Name:","Organization:");
var br2=addBizRow(p3,"Last Name:","Address:");
var br3=addBizRow(p3,"Title:","City:");
var br4=addBizRow(p3,"Cell Phone Number:","State:");
var br5=addBizRow(p3,"Phone Number:","Postal Code:");
var br6=addBizRow(p3,"Email:","Country:");
var br7=addBizRow(p3,"URL:",null);

// Panel 4 - Web Hyperlink
var p4 = stack.add("group"); p4.orientation="column"; p4.alignChildren=["left","top"]; p4.alignment=["left","top"];
var wlURL = addMLFld(p4,"URL:",160);

// ---------- panel visibility ----------
var panels = [p0,p1,p2,p3,p4];
function showPanel(idx) { 
    for(var i=0;i<panels.length;i++) {
        panels[i].visible=(i===idx); 
    }
}
showPanel(0);
typeDrop.onChange = function(){ if(this.selection!==null) showPanel(this.selection.index); };

// ---------- buttons ----------
var btnGrp = dlg.add("group");
btnGrp.orientation = "row";
btnGrp.alignment = ["right","bottom"];
btnGrp.margins = [0,8,0,0];
var btnOK     = btnGrp.add("button", undefined, "OK",     {name:"ok"});
var btnCancel = btnGrp.add("button", undefined, "Cancel", {name:"cancel"});

// =====================================================================
// 15.  OK HANDLER
// =====================================================================
var finalQRPayload = "";
var finalSizePts = 0;

btnOK.onClick = function () {
    // validate size
    var rawSize = parseFloat(sizeInput.text);
    if (isNaN(rawSize) || rawSize <= 0) {
        alert("Please enter a valid QR code size.", "Mitraphix QR Code");
        return;
    }
    var unitStr = unitDrop.selection ? unitDrop.selection.text : "px";
    finalSizePts = toPoints(rawSize, unitStr);
    if (finalSizePts < 10) { alert("Size is too small (minimum ~10 pt).", "Mitraphix QR Code"); return; }

    var sel = typeDrop.selection ? typeDrop.selection.index : 0;
    var qrStr = "";

    switch (sel) {
        case 0: // Plain Text
            qrStr = ptContent.text ? String(ptContent.text).replace(/^\s+|\s+$/g, "") : "";
            break;
        case 1: // Text Message
            var ph = tmPhone.text ? String(tmPhone.text) : "";
            var msg = tmMsg.text ? String(tmMsg.text) : "";
            var cleanPhone = ph.replace(/[^\d+]/g, "");
            if (!cleanPhone) { alert("Please enter a Phone Number.", "Mitraphix QR Code"); return; }
            qrStr = "SMSTO:" + cleanPhone + ":" + msg;
            break;
        case 2: // Email
            var em = emAddr.text ? String(emAddr.text) : "";
            var subj = emSubj.text ? String(emSubj.text) : "";
            var body = emBody.text ? String(emBody.text) : "";
            em = em.replace(/^\s+|\s+$/g, "");
            if (!em) { alert("Please enter an Email Address.", "Mitraphix QR Code"); return; }
            qrStr = "mailto:" + em;
            var pp=[];
            if(subj) pp.push("subject="+encodeURIComponent(subj));
            if(body) pp.push("body="+encodeURIComponent(body));
            if(pp.length) qrStr += "?" + pp.join("&");
            break;
        case 3: // Business Card
            var fn_val = br1.l.text ? String(br1.l.text) : "";
            var ln_val = br2.l.text ? String(br2.l.text) : "";
            if (!fn_val && !ln_val) { alert("Please enter at least a First Name or Last Name.", "Mitraphix QR Code"); return; }
            qrStr = buildVCard({
                fn: fn_val, org: br1.r.text ? String(br1.r.text) : "",
                ln: ln_val, addr: br2.r.text ? String(br2.r.text) : "",
                title: br3.l.text ? String(br3.l.text) : "", city: br3.r.text ? String(br3.r.text) : "",
                cell: br4.l.text ? String(br4.l.text) : "", state: br4.r.text ? String(br4.r.text) : "",
                phone: br5.l.text ? String(br5.l.text) : "", zip: br5.r.text ? String(br5.r.text) : "",
                email: br6.l.text ? String(br6.l.text) : "", country: br6.r.text ? String(br6.r.text) : "",
                url: br7.l.text ? String(br7.l.text) : ""
            });
            break;
        case 4: // Web Hyperlink
            var url = wlURL.text ? String(wlURL.text) : "";
            url = url.replace(/^\s+|\s+$/g, "");
            if (!url) { alert("Please enter a URL.", "Mitraphix QR Code"); return; }
            qrStr = url;
            if (!/^https?:\/\//i.test(qrStr)) qrStr = "https://" + qrStr;
            break;
    }

    if (!qrStr || qrStr.replace(/\s+/g, "") === "") { 
        alert("Please enter content for the QR code.", "Mitraphix QR Code"); 
        return; 
    }

    finalQRPayload = qrStr;
    dlg.close(1);
};

dlg.layout.layout(true);
dlg.center();

if (dlg.show() === 1) {
    try {
        var qr = generateQR(finalQRPayload);
        if (!qr) { alert("Data is too long for a QR code.", "Mitraphix QR Code"); }
        else { renderQR(qr, finalSizePts); }
    } catch (e) {
        alert("Error generating QR code:\n" + e.message, "Mitraphix QR Code");
    }
}

})();
