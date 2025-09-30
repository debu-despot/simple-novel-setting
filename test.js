const removeMultiBlankLines = (text)=> {
	const converted = text.replace(/\n{2,}/g, "\n");
	return converted;
};

const t = String.raw`



C:\Development\profile\about.html


sssssss


`;

console.log(removeMultiBlankLines(t));