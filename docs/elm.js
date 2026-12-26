(function(scope){
'use strict';

function F(arity, fun, wrapper) {
  wrapper.a = arity;
  wrapper.f = fun;
  return wrapper;
}

function F2(fun) {
  return F(2, fun, function(a) { return function(b) { return fun(a,b); }; })
}
function F3(fun) {
  return F(3, fun, function(a) {
    return function(b) { return function(c) { return fun(a, b, c); }; };
  });
}
function F4(fun) {
  return F(4, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return fun(a, b, c, d); }; }; };
  });
}
function F5(fun) {
  return F(5, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return fun(a, b, c, d, e); }; }; }; };
  });
}
function F6(fun) {
  return F(6, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return fun(a, b, c, d, e, f); }; }; }; }; };
  });
}
function F7(fun) {
  return F(7, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return fun(a, b, c, d, e, f, g); }; }; }; }; }; };
  });
}
function F8(fun) {
  return F(8, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) {
    return fun(a, b, c, d, e, f, g, h); }; }; }; }; }; }; };
  });
}
function F9(fun) {
  return F(9, fun, function(a) { return function(b) { return function(c) {
    return function(d) { return function(e) { return function(f) {
    return function(g) { return function(h) { return function(i) {
    return fun(a, b, c, d, e, f, g, h, i); }; }; }; }; }; }; }; };
  });
}

function A2(fun, a, b) {
  return fun.a === 2 ? fun.f(a, b) : fun(a)(b);
}
function A3(fun, a, b, c) {
  return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c);
}
function A4(fun, a, b, c, d) {
  return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d);
}
function A5(fun, a, b, c, d, e) {
  return fun.a === 5 ? fun.f(a, b, c, d, e) : fun(a)(b)(c)(d)(e);
}
function A6(fun, a, b, c, d, e, f) {
  return fun.a === 6 ? fun.f(a, b, c, d, e, f) : fun(a)(b)(c)(d)(e)(f);
}
function A7(fun, a, b, c, d, e, f, g) {
  return fun.a === 7 ? fun.f(a, b, c, d, e, f, g) : fun(a)(b)(c)(d)(e)(f)(g);
}
function A8(fun, a, b, c, d, e, f, g, h) {
  return fun.a === 8 ? fun.f(a, b, c, d, e, f, g, h) : fun(a)(b)(c)(d)(e)(f)(g)(h);
}
function A9(fun, a, b, c, d, e, f, g, h, i) {
  return fun.a === 9 ? fun.f(a, b, c, d, e, f, g, h, i) : fun(a)(b)(c)(d)(e)(f)(g)(h)(i);
}




var _JsArray_empty = [];

function _JsArray_singleton(value)
{
    return [value];
}

function _JsArray_length(array)
{
    return array.length;
}

var _JsArray_initialize = F3(function(size, offset, func)
{
    var result = new Array(size);

    for (var i = 0; i < size; i++)
    {
        result[i] = func(offset + i);
    }

    return result;
});

var _JsArray_initializeFromList = F2(function (max, ls)
{
    var result = new Array(max);

    for (var i = 0; i < max && ls.b; i++)
    {
        result[i] = ls.a;
        ls = ls.b;
    }

    result.length = i;
    return _Utils_Tuple2(result, ls);
});

var _JsArray_unsafeGet = F2(function(index, array)
{
    return array[index];
});

var _JsArray_unsafeSet = F3(function(index, value, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[index] = value;
    return result;
});

var _JsArray_push = F2(function(value, array)
{
    var length = array.length;
    var result = new Array(length + 1);

    for (var i = 0; i < length; i++)
    {
        result[i] = array[i];
    }

    result[length] = value;
    return result;
});

var _JsArray_foldl = F3(function(func, acc, array)
{
    var length = array.length;

    for (var i = 0; i < length; i++)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_foldr = F3(function(func, acc, array)
{
    for (var i = array.length - 1; i >= 0; i--)
    {
        acc = A2(func, array[i], acc);
    }

    return acc;
});

var _JsArray_map = F2(function(func, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = func(array[i]);
    }

    return result;
});

var _JsArray_indexedMap = F3(function(func, offset, array)
{
    var length = array.length;
    var result = new Array(length);

    for (var i = 0; i < length; i++)
    {
        result[i] = A2(func, offset + i, array[i]);
    }

    return result;
});

var _JsArray_slice = F3(function(from, to, array)
{
    return array.slice(from, to);
});

var _JsArray_appendN = F3(function(n, dest, source)
{
    var destLen = dest.length;
    var itemsToCopy = n - destLen;

    if (itemsToCopy > source.length)
    {
        itemsToCopy = source.length;
    }

    var size = destLen + itemsToCopy;
    var result = new Array(size);

    for (var i = 0; i < destLen; i++)
    {
        result[i] = dest[i];
    }

    for (var i = 0; i < itemsToCopy; i++)
    {
        result[i + destLen] = source[i];
    }

    return result;
});



// LOG

var _Debug_log = F2(function(tag, value)
{
	return value;
});

var _Debug_log_UNUSED = F2(function(tag, value)
{
	console.log(tag + ': ' + _Debug_toString(value));
	return value;
});


// TODOS

function _Debug_todo(moduleName, region)
{
	return function(message) {
		_Debug_crash(8, moduleName, region, message);
	};
}

function _Debug_todoCase(moduleName, region, value)
{
	return function(message) {
		_Debug_crash(9, moduleName, region, value, message);
	};
}


// TO STRING

function _Debug_toString(value)
{
	return '<internals>';
}

function _Debug_toString_UNUSED(value)
{
	return _Debug_toAnsiString(false, value);
}

function _Debug_toAnsiString(ansi, value)
{
	if (typeof value === 'function')
	{
		return _Debug_internalColor(ansi, '<function>');
	}

	if (typeof value === 'boolean')
	{
		return _Debug_ctorColor(ansi, value ? 'True' : 'False');
	}

	if (typeof value === 'number')
	{
		return _Debug_numberColor(ansi, value + '');
	}

	if (value instanceof String)
	{
		return _Debug_charColor(ansi, "'" + _Debug_addSlashes(value, true) + "'");
	}

	if (typeof value === 'string')
	{
		return _Debug_stringColor(ansi, '"' + _Debug_addSlashes(value, false) + '"');
	}

	if (typeof value === 'object' && '$' in value)
	{
		var tag = value.$;

		if (typeof tag === 'number')
		{
			return _Debug_internalColor(ansi, '<internals>');
		}

		if (tag[0] === '#')
		{
			var output = [];
			for (var k in value)
			{
				if (k === '$') continue;
				output.push(_Debug_toAnsiString(ansi, value[k]));
			}
			return '(' + output.join(',') + ')';
		}

		if (tag === 'Set_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Set')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Set$toList(value));
		}

		if (tag === 'RBNode_elm_builtin' || tag === 'RBEmpty_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Dict')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Dict$toList(value));
		}

		if (tag === 'Array_elm_builtin')
		{
			return _Debug_ctorColor(ansi, 'Array')
				+ _Debug_fadeColor(ansi, '.fromList') + ' '
				+ _Debug_toAnsiString(ansi, $elm$core$Array$toList(value));
		}

		if (tag === '::' || tag === '[]')
		{
			var output = '[';

			value.b && (output += _Debug_toAnsiString(ansi, value.a), value = value.b)

			for (; value.b; value = value.b) // WHILE_CONS
			{
				output += ',' + _Debug_toAnsiString(ansi, value.a);
			}
			return output + ']';
		}

		var output = '';
		for (var i in value)
		{
			if (i === '$') continue;
			var str = _Debug_toAnsiString(ansi, value[i]);
			var c0 = str[0];
			var parenless = c0 === '{' || c0 === '(' || c0 === '[' || c0 === '<' || c0 === '"' || str.indexOf(' ') < 0;
			output += ' ' + (parenless ? str : '(' + str + ')');
		}
		return _Debug_ctorColor(ansi, tag) + output;
	}

	if (typeof DataView === 'function' && value instanceof DataView)
	{
		return _Debug_stringColor(ansi, '<' + value.byteLength + ' bytes>');
	}

	if (typeof File !== 'undefined' && value instanceof File)
	{
		return _Debug_internalColor(ansi, '<' + value.name + '>');
	}

	if (typeof value === 'object')
	{
		var output = [];
		for (var key in value)
		{
			var field = key[0] === '_' ? key.slice(1) : key;
			output.push(_Debug_fadeColor(ansi, field) + ' = ' + _Debug_toAnsiString(ansi, value[key]));
		}
		if (output.length === 0)
		{
			return '{}';
		}
		return '{ ' + output.join(', ') + ' }';
	}

	return _Debug_internalColor(ansi, '<internals>');
}

function _Debug_addSlashes(str, isChar)
{
	var s = str
		.replace(/\\/g, '\\\\')
		.replace(/\n/g, '\\n')
		.replace(/\t/g, '\\t')
		.replace(/\r/g, '\\r')
		.replace(/\v/g, '\\v')
		.replace(/\0/g, '\\0');

	if (isChar)
	{
		return s.replace(/\'/g, '\\\'');
	}
	else
	{
		return s.replace(/\"/g, '\\"');
	}
}

function _Debug_ctorColor(ansi, string)
{
	return ansi ? '\x1b[96m' + string + '\x1b[0m' : string;
}

function _Debug_numberColor(ansi, string)
{
	return ansi ? '\x1b[95m' + string + '\x1b[0m' : string;
}

function _Debug_stringColor(ansi, string)
{
	return ansi ? '\x1b[93m' + string + '\x1b[0m' : string;
}

function _Debug_charColor(ansi, string)
{
	return ansi ? '\x1b[92m' + string + '\x1b[0m' : string;
}

function _Debug_fadeColor(ansi, string)
{
	return ansi ? '\x1b[37m' + string + '\x1b[0m' : string;
}

function _Debug_internalColor(ansi, string)
{
	return ansi ? '\x1b[36m' + string + '\x1b[0m' : string;
}

function _Debug_toHexDigit(n)
{
	return String.fromCharCode(n < 10 ? 48 + n : 55 + n);
}


// CRASH


function _Debug_crash(identifier)
{
	throw new Error('https://github.com/elm/core/blob/1.0.0/hints/' + identifier + '.md');
}


function _Debug_crash_UNUSED(identifier, fact1, fact2, fact3, fact4)
{
	switch(identifier)
	{
		case 0:
			throw new Error('What node should I take over? In JavaScript I need something like:\n\n    Elm.Main.init({\n        node: document.getElementById("elm-node")\n    })\n\nYou need to do this with any Browser.sandbox or Browser.element program.');

		case 1:
			throw new Error('Browser.application programs cannot handle URLs like this:\n\n    ' + document.location.href + '\n\nWhat is the root? The root of your file system? Try looking at this program with `elm reactor` or some other server.');

		case 2:
			var jsonErrorString = fact1;
			throw new Error('Problem with the flags given to your Elm program on initialization.\n\n' + jsonErrorString);

		case 3:
			var portName = fact1;
			throw new Error('There can only be one port named `' + portName + '`, but your program has multiple.');

		case 4:
			var portName = fact1;
			var problem = fact2;
			throw new Error('Trying to send an unexpected type of value through port `' + portName + '`:\n' + problem);

		case 5:
			throw new Error('Trying to use `(==)` on functions.\nThere is no way to know if functions are "the same" in the Elm sense.\nRead more about this at https://package.elm-lang.org/packages/elm/core/latest/Basics#== which describes why it is this way and what the better version will look like.');

		case 6:
			var moduleName = fact1;
			throw new Error('Your page is loading multiple Elm scripts with a module named ' + moduleName + '. Maybe a duplicate script is getting loaded accidentally? If not, rename one of them so I know which is which!');

		case 8:
			var moduleName = fact1;
			var region = fact2;
			var message = fact3;
			throw new Error('TODO in module `' + moduleName + '` ' + _Debug_regionToString(region) + '\n\n' + message);

		case 9:
			var moduleName = fact1;
			var region = fact2;
			var value = fact3;
			var message = fact4;
			throw new Error(
				'TODO in module `' + moduleName + '` from the `case` expression '
				+ _Debug_regionToString(region) + '\n\nIt received the following value:\n\n    '
				+ _Debug_toString(value).replace('\n', '\n    ')
				+ '\n\nBut the branch that handles it says:\n\n    ' + message.replace('\n', '\n    ')
			);

		case 10:
			throw new Error('Bug in https://github.com/elm/virtual-dom/issues');

		case 11:
			throw new Error('Cannot perform mod 0. Division by zero error.');
	}
}

function _Debug_regionToString(region)
{
	if (region.gV.cI === region.fH.cI)
	{
		return 'on line ' + region.gV.cI;
	}
	return 'on lines ' + region.gV.cI + ' through ' + region.fH.cI;
}



// EQUALITY

function _Utils_eq(x, y)
{
	for (
		var pair, stack = [], isEqual = _Utils_eqHelp(x, y, 0, stack);
		isEqual && (pair = stack.pop());
		isEqual = _Utils_eqHelp(pair.a, pair.b, 0, stack)
		)
	{}

	return isEqual;
}

function _Utils_eqHelp(x, y, depth, stack)
{
	if (x === y)
	{
		return true;
	}

	if (typeof x !== 'object' || x === null || y === null)
	{
		typeof x === 'function' && _Debug_crash(5);
		return false;
	}

	if (depth > 100)
	{
		stack.push(_Utils_Tuple2(x,y));
		return true;
	}

	/**_UNUSED/
	if (x.$ === 'Set_elm_builtin')
	{
		x = $elm$core$Set$toList(x);
		y = $elm$core$Set$toList(y);
	}
	if (x.$ === 'RBNode_elm_builtin' || x.$ === 'RBEmpty_elm_builtin')
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	/**/
	if (x.$ < 0)
	{
		x = $elm$core$Dict$toList(x);
		y = $elm$core$Dict$toList(y);
	}
	//*/

	for (var key in x)
	{
		if (!_Utils_eqHelp(x[key], y[key], depth + 1, stack))
		{
			return false;
		}
	}
	return true;
}

var _Utils_equal = F2(_Utils_eq);
var _Utils_notEqual = F2(function(a, b) { return !_Utils_eq(a,b); });



// COMPARISONS

// Code in Generate/JavaScript.hs, Basics.js, and List.js depends on
// the particular integer values assigned to LT, EQ, and GT.

function _Utils_cmp(x, y, ord)
{
	if (typeof x !== 'object')
	{
		return x === y ? /*EQ*/ 0 : x < y ? /*LT*/ -1 : /*GT*/ 1;
	}

	/**_UNUSED/
	if (x instanceof String)
	{
		var a = x.valueOf();
		var b = y.valueOf();
		return a === b ? 0 : a < b ? -1 : 1;
	}
	//*/

	/**/
	if (typeof x.$ === 'undefined')
	//*/
	/**_UNUSED/
	if (x.$[0] === '#')
	//*/
	{
		return (ord = _Utils_cmp(x.a, y.a))
			? ord
			: (ord = _Utils_cmp(x.b, y.b))
				? ord
				: _Utils_cmp(x.c, y.c);
	}

	// traverse conses until end of a list or a mismatch
	for (; x.b && y.b && !(ord = _Utils_cmp(x.a, y.a)); x = x.b, y = y.b) {} // WHILE_CONSES
	return ord || (x.b ? /*GT*/ 1 : y.b ? /*LT*/ -1 : /*EQ*/ 0);
}

var _Utils_lt = F2(function(a, b) { return _Utils_cmp(a, b) < 0; });
var _Utils_le = F2(function(a, b) { return _Utils_cmp(a, b) < 1; });
var _Utils_gt = F2(function(a, b) { return _Utils_cmp(a, b) > 0; });
var _Utils_ge = F2(function(a, b) { return _Utils_cmp(a, b) >= 0; });

var _Utils_compare = F2(function(x, y)
{
	var n = _Utils_cmp(x, y);
	return n < 0 ? $elm$core$Basics$LT : n ? $elm$core$Basics$GT : $elm$core$Basics$EQ;
});


// COMMON VALUES

var _Utils_Tuple0 = 0;
var _Utils_Tuple0_UNUSED = { $: '#0' };

function _Utils_Tuple2(a, b) { return { a: a, b: b }; }
function _Utils_Tuple2_UNUSED(a, b) { return { $: '#2', a: a, b: b }; }

function _Utils_Tuple3(a, b, c) { return { a: a, b: b, c: c }; }
function _Utils_Tuple3_UNUSED(a, b, c) { return { $: '#3', a: a, b: b, c: c }; }

function _Utils_chr(c) { return c; }
function _Utils_chr_UNUSED(c) { return new String(c); }


// RECORDS

function _Utils_update(oldRecord, updatedFields)
{
	var newRecord = {};

	for (var key in oldRecord)
	{
		newRecord[key] = oldRecord[key];
	}

	for (var key in updatedFields)
	{
		newRecord[key] = updatedFields[key];
	}

	return newRecord;
}


// APPEND

var _Utils_append = F2(_Utils_ap);

function _Utils_ap(xs, ys)
{
	// append Strings
	if (typeof xs === 'string')
	{
		return xs + ys;
	}

	// append Lists
	if (!xs.b)
	{
		return ys;
	}
	var root = _List_Cons(xs.a, ys);
	xs = xs.b
	for (var curr = root; xs.b; xs = xs.b) // WHILE_CONS
	{
		curr = curr.b = _List_Cons(xs.a, ys);
	}
	return root;
}



var _List_Nil = { $: 0 };
var _List_Nil_UNUSED = { $: '[]' };

function _List_Cons(hd, tl) { return { $: 1, a: hd, b: tl }; }
function _List_Cons_UNUSED(hd, tl) { return { $: '::', a: hd, b: tl }; }


var _List_cons = F2(_List_Cons);

function _List_fromArray(arr)
{
	var out = _List_Nil;
	for (var i = arr.length; i--; )
	{
		out = _List_Cons(arr[i], out);
	}
	return out;
}

function _List_toArray(xs)
{
	for (var out = []; xs.b; xs = xs.b) // WHILE_CONS
	{
		out.push(xs.a);
	}
	return out;
}

var _List_map2 = F3(function(f, xs, ys)
{
	for (var arr = []; xs.b && ys.b; xs = xs.b, ys = ys.b) // WHILE_CONSES
	{
		arr.push(A2(f, xs.a, ys.a));
	}
	return _List_fromArray(arr);
});

var _List_map3 = F4(function(f, xs, ys, zs)
{
	for (var arr = []; xs.b && ys.b && zs.b; xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A3(f, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map4 = F5(function(f, ws, xs, ys, zs)
{
	for (var arr = []; ws.b && xs.b && ys.b && zs.b; ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A4(f, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_map5 = F6(function(f, vs, ws, xs, ys, zs)
{
	for (var arr = []; vs.b && ws.b && xs.b && ys.b && zs.b; vs = vs.b, ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A5(f, vs.a, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

var _List_sortBy = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		return _Utils_cmp(f(a), f(b));
	}));
});

var _List_sortWith = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		var ord = A2(f, a, b);
		return ord === $elm$core$Basics$EQ ? 0 : ord === $elm$core$Basics$LT ? -1 : 1;
	}));
});



// MATH

var _Basics_add = F2(function(a, b) { return a + b; });
var _Basics_sub = F2(function(a, b) { return a - b; });
var _Basics_mul = F2(function(a, b) { return a * b; });
var _Basics_fdiv = F2(function(a, b) { return a / b; });
var _Basics_idiv = F2(function(a, b) { return (a / b) | 0; });
var _Basics_pow = F2(Math.pow);

var _Basics_remainderBy = F2(function(b, a) { return a % b; });

// https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/divmodnote-letter.pdf
var _Basics_modBy = F2(function(modulus, x)
{
	var answer = x % modulus;
	return modulus === 0
		? _Debug_crash(11)
		:
	((answer > 0 && modulus < 0) || (answer < 0 && modulus > 0))
		? answer + modulus
		: answer;
});


// TRIGONOMETRY

var _Basics_pi = Math.PI;
var _Basics_e = Math.E;
var _Basics_cos = Math.cos;
var _Basics_sin = Math.sin;
var _Basics_tan = Math.tan;
var _Basics_acos = Math.acos;
var _Basics_asin = Math.asin;
var _Basics_atan = Math.atan;
var _Basics_atan2 = F2(Math.atan2);


// MORE MATH

function _Basics_toFloat(x) { return x; }
function _Basics_truncate(n) { return n | 0; }
function _Basics_isInfinite(n) { return n === Infinity || n === -Infinity; }

var _Basics_ceiling = Math.ceil;
var _Basics_floor = Math.floor;
var _Basics_round = Math.round;
var _Basics_sqrt = Math.sqrt;
var _Basics_log = Math.log;
var _Basics_isNaN = isNaN;


// BOOLEANS

function _Basics_not(bool) { return !bool; }
var _Basics_and = F2(function(a, b) { return a && b; });
var _Basics_or  = F2(function(a, b) { return a || b; });
var _Basics_xor = F2(function(a, b) { return a !== b; });



var _String_cons = F2(function(chr, str)
{
	return chr + str;
});

function _String_uncons(string)
{
	var word = string.charCodeAt(0);
	return !isNaN(word)
		? $elm$core$Maybe$Just(
			0xD800 <= word && word <= 0xDBFF
				? _Utils_Tuple2(_Utils_chr(string[0] + string[1]), string.slice(2))
				: _Utils_Tuple2(_Utils_chr(string[0]), string.slice(1))
		)
		: $elm$core$Maybe$Nothing;
}

var _String_append = F2(function(a, b)
{
	return a + b;
});

function _String_length(str)
{
	return str.length;
}

var _String_map = F2(function(func, string)
{
	var len = string.length;
	var array = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = string.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			array[i] = func(_Utils_chr(string[i] + string[i+1]));
			i += 2;
			continue;
		}
		array[i] = func(_Utils_chr(string[i]));
		i++;
	}
	return array.join('');
});

var _String_filter = F2(function(isGood, str)
{
	var arr = [];
	var len = str.length;
	var i = 0;
	while (i < len)
	{
		var char = str[i];
		var word = str.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += str[i];
			i++;
		}

		if (isGood(_Utils_chr(char)))
		{
			arr.push(char);
		}
	}
	return arr.join('');
});

function _String_reverse(str)
{
	var len = str.length;
	var arr = new Array(len);
	var i = 0;
	while (i < len)
	{
		var word = str.charCodeAt(i);
		if (0xD800 <= word && word <= 0xDBFF)
		{
			arr[len - i] = str[i + 1];
			i++;
			arr[len - i] = str[i - 1];
			i++;
		}
		else
		{
			arr[len - i] = str[i];
			i++;
		}
	}
	return arr.join('');
}

var _String_foldl = F3(function(func, state, string)
{
	var len = string.length;
	var i = 0;
	while (i < len)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		i++;
		if (0xD800 <= word && word <= 0xDBFF)
		{
			char += string[i];
			i++;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_foldr = F3(function(func, state, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		state = A2(func, _Utils_chr(char), state);
	}
	return state;
});

var _String_split = F2(function(sep, str)
{
	return str.split(sep);
});

var _String_join = F2(function(sep, strs)
{
	return strs.join(sep);
});

var _String_slice = F3(function(start, end, str) {
	return str.slice(start, end);
});

function _String_trim(str)
{
	return str.trim();
}

function _String_trimLeft(str)
{
	return str.replace(/^\s+/, '');
}

function _String_trimRight(str)
{
	return str.replace(/\s+$/, '');
}

function _String_words(str)
{
	return _List_fromArray(str.trim().split(/\s+/g));
}

function _String_lines(str)
{
	return _List_fromArray(str.split(/\r\n|\r|\n/g));
}

function _String_toUpper(str)
{
	return str.toUpperCase();
}

function _String_toLower(str)
{
	return str.toLowerCase();
}

var _String_any = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (isGood(_Utils_chr(char)))
		{
			return true;
		}
	}
	return false;
});

var _String_all = F2(function(isGood, string)
{
	var i = string.length;
	while (i--)
	{
		var char = string[i];
		var word = string.charCodeAt(i);
		if (0xDC00 <= word && word <= 0xDFFF)
		{
			i--;
			char = string[i] + char;
		}
		if (!isGood(_Utils_chr(char)))
		{
			return false;
		}
	}
	return true;
});

var _String_contains = F2(function(sub, str)
{
	return str.indexOf(sub) > -1;
});

var _String_startsWith = F2(function(sub, str)
{
	return str.indexOf(sub) === 0;
});

var _String_endsWith = F2(function(sub, str)
{
	return str.length >= sub.length &&
		str.lastIndexOf(sub) === str.length - sub.length;
});

var _String_indexes = F2(function(sub, str)
{
	var subLen = sub.length;

	if (subLen < 1)
	{
		return _List_Nil;
	}

	var i = 0;
	var is = [];

	while ((i = str.indexOf(sub, i)) > -1)
	{
		is.push(i);
		i = i + subLen;
	}

	return _List_fromArray(is);
});


// TO STRING

function _String_fromNumber(number)
{
	return number + '';
}


// INT CONVERSIONS

function _String_toInt(str)
{
	var total = 0;
	var code0 = str.charCodeAt(0);
	var start = code0 == 0x2B /* + */ || code0 == 0x2D /* - */ ? 1 : 0;

	for (var i = start; i < str.length; ++i)
	{
		var code = str.charCodeAt(i);
		if (code < 0x30 || 0x39 < code)
		{
			return $elm$core$Maybe$Nothing;
		}
		total = 10 * total + code - 0x30;
	}

	return i == start
		? $elm$core$Maybe$Nothing
		: $elm$core$Maybe$Just(code0 == 0x2D ? -total : total);
}


// FLOAT CONVERSIONS

function _String_toFloat(s)
{
	// check if it is a hex, octal, or binary number
	if (s.length === 0 || /[\sxbo]/.test(s))
	{
		return $elm$core$Maybe$Nothing;
	}
	var n = +s;
	// faster isNaN check
	return n === n ? $elm$core$Maybe$Just(n) : $elm$core$Maybe$Nothing;
}

function _String_fromList(chars)
{
	return _List_toArray(chars).join('');
}




function _Char_toCode(char)
{
	var code = char.charCodeAt(0);
	if (0xD800 <= code && code <= 0xDBFF)
	{
		return (code - 0xD800) * 0x400 + char.charCodeAt(1) - 0xDC00 + 0x10000
	}
	return code;
}

function _Char_fromCode(code)
{
	return _Utils_chr(
		(code < 0 || 0x10FFFF < code)
			? '\uFFFD'
			:
		(code <= 0xFFFF)
			? String.fromCharCode(code)
			:
		(code -= 0x10000,
			String.fromCharCode(Math.floor(code / 0x400) + 0xD800, code % 0x400 + 0xDC00)
		)
	);
}

function _Char_toUpper(char)
{
	return _Utils_chr(char.toUpperCase());
}

function _Char_toLower(char)
{
	return _Utils_chr(char.toLowerCase());
}

function _Char_toLocaleUpper(char)
{
	return _Utils_chr(char.toLocaleUpperCase());
}

function _Char_toLocaleLower(char)
{
	return _Utils_chr(char.toLocaleLowerCase());
}



/**_UNUSED/
function _Json_errorToString(error)
{
	return $elm$json$Json$Decode$errorToString(error);
}
//*/


// CORE DECODERS

function _Json_succeed(msg)
{
	return {
		$: 0,
		a: msg
	};
}

function _Json_fail(msg)
{
	return {
		$: 1,
		a: msg
	};
}

function _Json_decodePrim(decoder)
{
	return { $: 2, b: decoder };
}

var _Json_decodeInt = _Json_decodePrim(function(value) {
	return (typeof value !== 'number')
		? _Json_expecting('an INT', value)
		:
	(-2147483647 < value && value < 2147483647 && (value | 0) === value)
		? $elm$core$Result$Ok(value)
		:
	(isFinite(value) && !(value % 1))
		? $elm$core$Result$Ok(value)
		: _Json_expecting('an INT', value);
});

var _Json_decodeBool = _Json_decodePrim(function(value) {
	return (typeof value === 'boolean')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a BOOL', value);
});

var _Json_decodeFloat = _Json_decodePrim(function(value) {
	return (typeof value === 'number')
		? $elm$core$Result$Ok(value)
		: _Json_expecting('a FLOAT', value);
});

var _Json_decodeValue = _Json_decodePrim(function(value) {
	return $elm$core$Result$Ok(_Json_wrap(value));
});

var _Json_decodeString = _Json_decodePrim(function(value) {
	return (typeof value === 'string')
		? $elm$core$Result$Ok(value)
		: (value instanceof String)
			? $elm$core$Result$Ok(value + '')
			: _Json_expecting('a STRING', value);
});

function _Json_decodeList(decoder) { return { $: 3, b: decoder }; }
function _Json_decodeArray(decoder) { return { $: 4, b: decoder }; }

function _Json_decodeNull(value) { return { $: 5, c: value }; }

var _Json_decodeField = F2(function(field, decoder)
{
	return {
		$: 6,
		d: field,
		b: decoder
	};
});

var _Json_decodeIndex = F2(function(index, decoder)
{
	return {
		$: 7,
		e: index,
		b: decoder
	};
});

function _Json_decodeKeyValuePairs(decoder)
{
	return {
		$: 8,
		b: decoder
	};
}

function _Json_mapMany(f, decoders)
{
	return {
		$: 9,
		f: f,
		g: decoders
	};
}

var _Json_andThen = F2(function(callback, decoder)
{
	return {
		$: 10,
		b: decoder,
		h: callback
	};
});

function _Json_oneOf(decoders)
{
	return {
		$: 11,
		g: decoders
	};
}


// DECODING OBJECTS

var _Json_map1 = F2(function(f, d1)
{
	return _Json_mapMany(f, [d1]);
});

var _Json_map2 = F3(function(f, d1, d2)
{
	return _Json_mapMany(f, [d1, d2]);
});

var _Json_map3 = F4(function(f, d1, d2, d3)
{
	return _Json_mapMany(f, [d1, d2, d3]);
});

var _Json_map4 = F5(function(f, d1, d2, d3, d4)
{
	return _Json_mapMany(f, [d1, d2, d3, d4]);
});

var _Json_map5 = F6(function(f, d1, d2, d3, d4, d5)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5]);
});

var _Json_map6 = F7(function(f, d1, d2, d3, d4, d5, d6)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6]);
});

var _Json_map7 = F8(function(f, d1, d2, d3, d4, d5, d6, d7)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7]);
});

var _Json_map8 = F9(function(f, d1, d2, d3, d4, d5, d6, d7, d8)
{
	return _Json_mapMany(f, [d1, d2, d3, d4, d5, d6, d7, d8]);
});


// DECODE

var _Json_runOnString = F2(function(decoder, string)
{
	try
	{
		var value = JSON.parse(string);
		return _Json_runHelp(decoder, value);
	}
	catch (e)
	{
		return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'This is not valid JSON! ' + e.message, _Json_wrap(string)));
	}
});

var _Json_run = F2(function(decoder, value)
{
	return _Json_runHelp(decoder, _Json_unwrap(value));
});

function _Json_runHelp(decoder, value)
{
	switch (decoder.$)
	{
		case 2:
			return decoder.b(value);

		case 5:
			return (value === null)
				? $elm$core$Result$Ok(decoder.c)
				: _Json_expecting('null', value);

		case 3:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('a LIST', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _List_fromArray);

		case 4:
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			return _Json_runArrayDecoder(decoder.b, value, _Json_toElmArray);

		case 6:
			var field = decoder.d;
			if (typeof value !== 'object' || value === null || !(field in value))
			{
				return _Json_expecting('an OBJECT with a field named `' + field + '`', value);
			}
			var result = _Json_runHelp(decoder.b, value[field]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, field, result.a));

		case 7:
			var index = decoder.e;
			if (!_Json_isArray(value))
			{
				return _Json_expecting('an ARRAY', value);
			}
			if (index >= value.length)
			{
				return _Json_expecting('a LONGER array. Need index ' + index + ' but only see ' + value.length + ' entries', value);
			}
			var result = _Json_runHelp(decoder.b, value[index]);
			return ($elm$core$Result$isOk(result)) ? result : $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, index, result.a));

		case 8:
			if (typeof value !== 'object' || value === null || _Json_isArray(value))
			{
				return _Json_expecting('an OBJECT', value);
			}

			var keyValuePairs = _List_Nil;
			// TODO test perf of Object.keys and switch when support is good enough
			for (var key in value)
			{
				if (Object.prototype.hasOwnProperty.call(value, key))
				{
					var result = _Json_runHelp(decoder.b, value[key]);
					if (!$elm$core$Result$isOk(result))
					{
						return $elm$core$Result$Err(A2($elm$json$Json$Decode$Field, key, result.a));
					}
					keyValuePairs = _List_Cons(_Utils_Tuple2(key, result.a), keyValuePairs);
				}
			}
			return $elm$core$Result$Ok($elm$core$List$reverse(keyValuePairs));

		case 9:
			var answer = decoder.f;
			var decoders = decoder.g;
			for (var i = 0; i < decoders.length; i++)
			{
				var result = _Json_runHelp(decoders[i], value);
				if (!$elm$core$Result$isOk(result))
				{
					return result;
				}
				answer = answer(result.a);
			}
			return $elm$core$Result$Ok(answer);

		case 10:
			var result = _Json_runHelp(decoder.b, value);
			return (!$elm$core$Result$isOk(result))
				? result
				: _Json_runHelp(decoder.h(result.a), value);

		case 11:
			var errors = _List_Nil;
			for (var temp = decoder.g; temp.b; temp = temp.b) // WHILE_CONS
			{
				var result = _Json_runHelp(temp.a, value);
				if ($elm$core$Result$isOk(result))
				{
					return result;
				}
				errors = _List_Cons(result.a, errors);
			}
			return $elm$core$Result$Err($elm$json$Json$Decode$OneOf($elm$core$List$reverse(errors)));

		case 1:
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, decoder.a, _Json_wrap(value)));

		case 0:
			return $elm$core$Result$Ok(decoder.a);
	}
}

function _Json_runArrayDecoder(decoder, value, toElmValue)
{
	var len = value.length;
	var array = new Array(len);
	for (var i = 0; i < len; i++)
	{
		var result = _Json_runHelp(decoder, value[i]);
		if (!$elm$core$Result$isOk(result))
		{
			return $elm$core$Result$Err(A2($elm$json$Json$Decode$Index, i, result.a));
		}
		array[i] = result.a;
	}
	return $elm$core$Result$Ok(toElmValue(array));
}

function _Json_isArray(value)
{
	return Array.isArray(value) || (typeof FileList !== 'undefined' && value instanceof FileList);
}

function _Json_toElmArray(array)
{
	return A2($elm$core$Array$initialize, array.length, function(i) { return array[i]; });
}

function _Json_expecting(type, value)
{
	return $elm$core$Result$Err(A2($elm$json$Json$Decode$Failure, 'Expecting ' + type, _Json_wrap(value)));
}


// EQUALITY

function _Json_equality(x, y)
{
	if (x === y)
	{
		return true;
	}

	if (x.$ !== y.$)
	{
		return false;
	}

	switch (x.$)
	{
		case 0:
		case 1:
			return x.a === y.a;

		case 2:
			return x.b === y.b;

		case 5:
			return x.c === y.c;

		case 3:
		case 4:
		case 8:
			return _Json_equality(x.b, y.b);

		case 6:
			return x.d === y.d && _Json_equality(x.b, y.b);

		case 7:
			return x.e === y.e && _Json_equality(x.b, y.b);

		case 9:
			return x.f === y.f && _Json_listEquality(x.g, y.g);

		case 10:
			return x.h === y.h && _Json_equality(x.b, y.b);

		case 11:
			return _Json_listEquality(x.g, y.g);
	}
}

function _Json_listEquality(aDecoders, bDecoders)
{
	var len = aDecoders.length;
	if (len !== bDecoders.length)
	{
		return false;
	}
	for (var i = 0; i < len; i++)
	{
		if (!_Json_equality(aDecoders[i], bDecoders[i]))
		{
			return false;
		}
	}
	return true;
}


// ENCODE

var _Json_encode = F2(function(indentLevel, value)
{
	return JSON.stringify(_Json_unwrap(value), null, indentLevel) + '';
});

function _Json_wrap_UNUSED(value) { return { $: 0, a: value }; }
function _Json_unwrap_UNUSED(value) { return value.a; }

function _Json_wrap(value) { return value; }
function _Json_unwrap(value) { return value; }

function _Json_emptyArray() { return []; }
function _Json_emptyObject() { return {}; }

var _Json_addField = F3(function(key, value, object)
{
	var unwrapped = _Json_unwrap(value);
	if (!(key === 'toJSON' && typeof unwrapped === 'function'))
	{
		object[key] = unwrapped;
	}
	return object;
});

function _Json_addEntry(func)
{
	return F2(function(entry, array)
	{
		array.push(_Json_unwrap(func(entry)));
		return array;
	});
}

var _Json_encodeNull = _Json_wrap(null);



// TASKS

function _Scheduler_succeed(value)
{
	return {
		$: 0,
		a: value
	};
}

function _Scheduler_fail(error)
{
	return {
		$: 1,
		a: error
	};
}

function _Scheduler_binding(callback)
{
	return {
		$: 2,
		b: callback,
		c: null
	};
}

var _Scheduler_andThen = F2(function(callback, task)
{
	return {
		$: 3,
		b: callback,
		d: task
	};
});

var _Scheduler_onError = F2(function(callback, task)
{
	return {
		$: 4,
		b: callback,
		d: task
	};
});

function _Scheduler_receive(callback)
{
	return {
		$: 5,
		b: callback
	};
}


// PROCESSES

var _Scheduler_guid = 0;

function _Scheduler_rawSpawn(task)
{
	var proc = {
		$: 0,
		e: _Scheduler_guid++,
		f: task,
		g: null,
		h: []
	};

	_Scheduler_enqueue(proc);

	return proc;
}

function _Scheduler_spawn(task)
{
	return _Scheduler_binding(function(callback) {
		callback(_Scheduler_succeed(_Scheduler_rawSpawn(task)));
	});
}

function _Scheduler_rawSend(proc, msg)
{
	proc.h.push(msg);
	_Scheduler_enqueue(proc);
}

var _Scheduler_send = F2(function(proc, msg)
{
	return _Scheduler_binding(function(callback) {
		_Scheduler_rawSend(proc, msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});

function _Scheduler_kill(proc)
{
	return _Scheduler_binding(function(callback) {
		var task = proc.f;
		if (task.$ === 2 && task.c)
		{
			task.c();
		}

		proc.f = null;

		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
}


/* STEP PROCESSES

type alias Process =
  { $ : tag
  , id : unique_id
  , root : Task
  , stack : null | { $: SUCCEED | FAIL, a: callback, b: stack }
  , mailbox : [msg]
  }

*/


var _Scheduler_working = false;
var _Scheduler_queue = [];


function _Scheduler_enqueue(proc)
{
	_Scheduler_queue.push(proc);
	if (_Scheduler_working)
	{
		return;
	}
	_Scheduler_working = true;
	while (proc = _Scheduler_queue.shift())
	{
		_Scheduler_step(proc);
	}
	_Scheduler_working = false;
}


function _Scheduler_step(proc)
{
	while (proc.f)
	{
		var rootTag = proc.f.$;
		if (rootTag === 0 || rootTag === 1)
		{
			while (proc.g && proc.g.$ !== rootTag)
			{
				proc.g = proc.g.i;
			}
			if (!proc.g)
			{
				return;
			}
			proc.f = proc.g.b(proc.f.a);
			proc.g = proc.g.i;
		}
		else if (rootTag === 2)
		{
			proc.f.c = proc.f.b(function(newRoot) {
				proc.f = newRoot;
				_Scheduler_enqueue(proc);
			});
			return;
		}
		else if (rootTag === 5)
		{
			if (proc.h.length === 0)
			{
				return;
			}
			proc.f = proc.f.b(proc.h.shift());
		}
		else // if (rootTag === 3 || rootTag === 4)
		{
			proc.g = {
				$: rootTag === 3 ? 0 : 1,
				b: proc.f.b,
				i: proc.g
			};
			proc.f = proc.f.d;
		}
	}
}



function _Process_sleep(time)
{
	return _Scheduler_binding(function(callback) {
		var id = setTimeout(function() {
			callback(_Scheduler_succeed(_Utils_Tuple0));
		}, time);

		return function() { clearTimeout(id); };
	});
}




// PROGRAMS


var _Platform_worker = F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.hX,
		impl.iT,
		impl.iI,
		function() { return function() {} }
	);
});



// INITIALIZE A PROGRAM


function _Platform_initialize(flagDecoder, args, init, update, subscriptions, stepperBuilder)
{
	var result = A2(_Json_run, flagDecoder, _Json_wrap(args ? args['flags'] : undefined));
	$elm$core$Result$isOk(result) || _Debug_crash(2 /**_UNUSED/, _Json_errorToString(result.a) /**/);
	var managers = {};
	var initPair = init(result.a);
	var model = initPair.a;
	var stepper = stepperBuilder(sendToApp, model);
	var ports = _Platform_setupEffects(managers, sendToApp);

	function sendToApp(msg, viewMetadata)
	{
		var pair = A2(update, msg, model);
		stepper(model = pair.a, viewMetadata);
		_Platform_enqueueEffects(managers, pair.b, subscriptions(model));
	}

	_Platform_enqueueEffects(managers, initPair.b, subscriptions(model));

	return ports ? { ports: ports } : {};
}



// TRACK PRELOADS
//
// This is used by code in elm/browser and elm/http
// to register any HTTP requests that are triggered by init.
//


var _Platform_preload;


function _Platform_registerPreload(url)
{
	_Platform_preload.add(url);
}



// EFFECT MANAGERS


var _Platform_effectManagers = {};


function _Platform_setupEffects(managers, sendToApp)
{
	var ports;

	// setup all necessary effect managers
	for (var key in _Platform_effectManagers)
	{
		var manager = _Platform_effectManagers[key];

		if (manager.a)
		{
			ports = ports || {};
			ports[key] = manager.a(key, sendToApp);
		}

		managers[key] = _Platform_instantiateManager(manager, sendToApp);
	}

	return ports;
}


function _Platform_createManager(init, onEffects, onSelfMsg, cmdMap, subMap)
{
	return {
		b: init,
		c: onEffects,
		d: onSelfMsg,
		e: cmdMap,
		f: subMap
	};
}


function _Platform_instantiateManager(info, sendToApp)
{
	var router = {
		g: sendToApp,
		h: undefined
	};

	var onEffects = info.c;
	var onSelfMsg = info.d;
	var cmdMap = info.e;
	var subMap = info.f;

	function loop(state)
	{
		return A2(_Scheduler_andThen, loop, _Scheduler_receive(function(msg)
		{
			var value = msg.a;

			if (msg.$ === 0)
			{
				return A3(onSelfMsg, router, value, state);
			}

			return cmdMap && subMap
				? A4(onEffects, router, value.i, value.j, state)
				: A3(onEffects, router, cmdMap ? value.i : value.j, state);
		}));
	}

	return router.h = _Scheduler_rawSpawn(A2(_Scheduler_andThen, loop, info.b));
}



// ROUTING


var _Platform_sendToApp = F2(function(router, msg)
{
	return _Scheduler_binding(function(callback)
	{
		router.g(msg);
		callback(_Scheduler_succeed(_Utils_Tuple0));
	});
});


var _Platform_sendToSelf = F2(function(router, msg)
{
	return A2(_Scheduler_send, router.h, {
		$: 0,
		a: msg
	});
});



// BAGS


function _Platform_leaf(home)
{
	return function(value)
	{
		return {
			$: 1,
			k: home,
			l: value
		};
	};
}


function _Platform_batch(list)
{
	return {
		$: 2,
		m: list
	};
}


var _Platform_map = F2(function(tagger, bag)
{
	return {
		$: 3,
		n: tagger,
		o: bag
	}
});



// PIPE BAGS INTO EFFECT MANAGERS
//
// Effects must be queued!
//
// Say your init contains a synchronous command, like Time.now or Time.here
//
//   - This will produce a batch of effects (FX_1)
//   - The synchronous task triggers the subsequent `update` call
//   - This will produce a batch of effects (FX_2)
//
// If we just start dispatching FX_2, subscriptions from FX_2 can be processed
// before subscriptions from FX_1. No good! Earlier versions of this code had
// this problem, leading to these reports:
//
//   https://github.com/elm/core/issues/980
//   https://github.com/elm/core/pull/981
//   https://github.com/elm/compiler/issues/1776
//
// The queue is necessary to avoid ordering issues for synchronous commands.


// Why use true/false here? Why not just check the length of the queue?
// The goal is to detect "are we currently dispatching effects?" If we
// are, we need to bail and let the ongoing while loop handle things.
//
// Now say the queue has 1 element. When we dequeue the final element,
// the queue will be empty, but we are still actively dispatching effects.
// So you could get queue jumping in a really tricky category of cases.
//
var _Platform_effectsQueue = [];
var _Platform_effectsActive = false;


function _Platform_enqueueEffects(managers, cmdBag, subBag)
{
	_Platform_effectsQueue.push({ p: managers, q: cmdBag, r: subBag });

	if (_Platform_effectsActive) return;

	_Platform_effectsActive = true;
	for (var fx; fx = _Platform_effectsQueue.shift(); )
	{
		_Platform_dispatchEffects(fx.p, fx.q, fx.r);
	}
	_Platform_effectsActive = false;
}


function _Platform_dispatchEffects(managers, cmdBag, subBag)
{
	var effectsDict = {};
	_Platform_gatherEffects(true, cmdBag, effectsDict, null);
	_Platform_gatherEffects(false, subBag, effectsDict, null);

	for (var home in managers)
	{
		_Scheduler_rawSend(managers[home], {
			$: 'fx',
			a: effectsDict[home] || { i: _List_Nil, j: _List_Nil }
		});
	}
}


function _Platform_gatherEffects(isCmd, bag, effectsDict, taggers)
{
	switch (bag.$)
	{
		case 1:
			var home = bag.k;
			var effect = _Platform_toEffect(isCmd, home, taggers, bag.l);
			effectsDict[home] = _Platform_insert(isCmd, effect, effectsDict[home]);
			return;

		case 2:
			for (var list = bag.m; list.b; list = list.b) // WHILE_CONS
			{
				_Platform_gatherEffects(isCmd, list.a, effectsDict, taggers);
			}
			return;

		case 3:
			_Platform_gatherEffects(isCmd, bag.o, effectsDict, {
				s: bag.n,
				t: taggers
			});
			return;
	}
}


function _Platform_toEffect(isCmd, home, taggers, value)
{
	function applyTaggers(x)
	{
		for (var temp = taggers; temp; temp = temp.t)
		{
			x = temp.s(x);
		}
		return x;
	}

	var map = isCmd
		? _Platform_effectManagers[home].e
		: _Platform_effectManagers[home].f;

	return A2(map, applyTaggers, value)
}


function _Platform_insert(isCmd, newEffect, effects)
{
	effects = effects || { i: _List_Nil, j: _List_Nil };

	isCmd
		? (effects.i = _List_Cons(newEffect, effects.i))
		: (effects.j = _List_Cons(newEffect, effects.j));

	return effects;
}



// PORTS


function _Platform_checkPortName(name)
{
	if (_Platform_effectManagers[name])
	{
		_Debug_crash(3, name)
	}
}



// OUTGOING PORTS


function _Platform_outgoingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		e: _Platform_outgoingPortMap,
		u: converter,
		a: _Platform_setupOutgoingPort
	};
	return _Platform_leaf(name);
}


var _Platform_outgoingPortMap = F2(function(tagger, value) { return value; });


function _Platform_setupOutgoingPort(name)
{
	var subs = [];
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Process_sleep(0);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, cmdList, state)
	{
		for ( ; cmdList.b; cmdList = cmdList.b) // WHILE_CONS
		{
			// grab a separate reference to subs in case unsubscribe is called
			var currentSubs = subs;
			var value = _Json_unwrap(converter(cmdList.a));
			for (var i = 0; i < currentSubs.length; i++)
			{
				currentSubs[i](value);
			}
		}
		return init;
	});

	// PUBLIC API

	function subscribe(callback)
	{
		subs.push(callback);
	}

	function unsubscribe(callback)
	{
		// copy subs into a new array in case unsubscribe is called within a
		// subscribed callback
		subs = subs.slice();
		var index = subs.indexOf(callback);
		if (index >= 0)
		{
			subs.splice(index, 1);
		}
	}

	return {
		subscribe: subscribe,
		unsubscribe: unsubscribe
	};
}



// INCOMING PORTS


function _Platform_incomingPort(name, converter)
{
	_Platform_checkPortName(name);
	_Platform_effectManagers[name] = {
		f: _Platform_incomingPortMap,
		u: converter,
		a: _Platform_setupIncomingPort
	};
	return _Platform_leaf(name);
}


var _Platform_incomingPortMap = F2(function(tagger, finalTagger)
{
	return function(value)
	{
		return tagger(finalTagger(value));
	};
});


function _Platform_setupIncomingPort(name, sendToApp)
{
	var subs = _List_Nil;
	var converter = _Platform_effectManagers[name].u;

	// CREATE MANAGER

	var init = _Scheduler_succeed(null);

	_Platform_effectManagers[name].b = init;
	_Platform_effectManagers[name].c = F3(function(router, subList, state)
	{
		subs = subList;
		return init;
	});

	// PUBLIC API

	function send(incomingValue)
	{
		var result = A2(_Json_run, converter, _Json_wrap(incomingValue));

		$elm$core$Result$isOk(result) || _Debug_crash(4, name, result.a);

		var value = result.a;
		for (var temp = subs; temp.b; temp = temp.b) // WHILE_CONS
		{
			sendToApp(temp.a(value));
		}
	}

	return { send: send };
}



// EXPORT ELM MODULES
//
// Have DEBUG and PROD versions so that we can (1) give nicer errors in
// debug mode and (2) not pay for the bits needed for that in prod mode.
//


function _Platform_export(exports)
{
	scope['Elm']
		? _Platform_mergeExportsProd(scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsProd(obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6)
				: _Platform_mergeExportsProd(obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}


function _Platform_export_UNUSED(exports)
{
	scope['Elm']
		? _Platform_mergeExportsDebug('Elm', scope['Elm'], exports)
		: scope['Elm'] = exports;
}


function _Platform_mergeExportsDebug(moduleName, obj, exports)
{
	for (var name in exports)
	{
		(name in obj)
			? (name == 'init')
				? _Debug_crash(6, moduleName)
				: _Platform_mergeExportsDebug(moduleName + '.' + name, obj[name], exports[name])
			: (obj[name] = exports[name]);
	}
}




// HELPERS


var _VirtualDom_divertHrefToApp;

var _VirtualDom_doc = typeof document !== 'undefined' ? document : {};


function _VirtualDom_appendChild(parent, child)
{
	parent.appendChild(child);
}

var _VirtualDom_init = F4(function(virtualNode, flagDecoder, debugMetadata, args)
{
	// NOTE: this function needs _Platform_export available to work

	/**/
	var node = args['node'];
	//*/
	/**_UNUSED/
	var node = args && args['node'] ? args['node'] : _Debug_crash(0);
	//*/

	node.parentNode.replaceChild(
		_VirtualDom_render(virtualNode, function() {}),
		node
	);

	return {};
});



// TEXT


function _VirtualDom_text(string)
{
	return {
		$: 0,
		a: string
	};
}



// NODE


var _VirtualDom_nodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 1,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_node = _VirtualDom_nodeNS(undefined);



// KEYED NODE


var _VirtualDom_keyedNodeNS = F2(function(namespace, tag)
{
	return F2(function(factList, kidList)
	{
		for (var kids = [], descendantsCount = 0; kidList.b; kidList = kidList.b) // WHILE_CONS
		{
			var kid = kidList.a;
			descendantsCount += (kid.b.b || 0);
			kids.push(kid);
		}
		descendantsCount += kids.length;

		return {
			$: 2,
			c: tag,
			d: _VirtualDom_organizeFacts(factList),
			e: kids,
			f: namespace,
			b: descendantsCount
		};
	});
});


var _VirtualDom_keyedNode = _VirtualDom_keyedNodeNS(undefined);



// CUSTOM


function _VirtualDom_custom(factList, model, render, diff)
{
	return {
		$: 3,
		d: _VirtualDom_organizeFacts(factList),
		g: model,
		h: render,
		i: diff
	};
}



// MAP


var _VirtualDom_map = F2(function(tagger, node)
{
	return {
		$: 4,
		j: tagger,
		k: node,
		b: 1 + (node.b || 0)
	};
});



// LAZY


function _VirtualDom_thunk(refs, thunk)
{
	return {
		$: 5,
		l: refs,
		m: thunk,
		k: undefined
	};
}

var _VirtualDom_lazy = F2(function(func, a)
{
	return _VirtualDom_thunk([func, a], function() {
		return func(a);
	});
});

var _VirtualDom_lazy2 = F3(function(func, a, b)
{
	return _VirtualDom_thunk([func, a, b], function() {
		return A2(func, a, b);
	});
});

var _VirtualDom_lazy3 = F4(function(func, a, b, c)
{
	return _VirtualDom_thunk([func, a, b, c], function() {
		return A3(func, a, b, c);
	});
});

var _VirtualDom_lazy4 = F5(function(func, a, b, c, d)
{
	return _VirtualDom_thunk([func, a, b, c, d], function() {
		return A4(func, a, b, c, d);
	});
});

var _VirtualDom_lazy5 = F6(function(func, a, b, c, d, e)
{
	return _VirtualDom_thunk([func, a, b, c, d, e], function() {
		return A5(func, a, b, c, d, e);
	});
});

var _VirtualDom_lazy6 = F7(function(func, a, b, c, d, e, f)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f], function() {
		return A6(func, a, b, c, d, e, f);
	});
});

var _VirtualDom_lazy7 = F8(function(func, a, b, c, d, e, f, g)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g], function() {
		return A7(func, a, b, c, d, e, f, g);
	});
});

var _VirtualDom_lazy8 = F9(function(func, a, b, c, d, e, f, g, h)
{
	return _VirtualDom_thunk([func, a, b, c, d, e, f, g, h], function() {
		return A8(func, a, b, c, d, e, f, g, h);
	});
});



// FACTS


var _VirtualDom_on = F2(function(key, handler)
{
	return {
		$: 'a0',
		n: key,
		o: handler
	};
});
var _VirtualDom_style = F2(function(key, value)
{
	return {
		$: 'a1',
		n: key,
		o: value
	};
});
var _VirtualDom_property = F2(function(key, value)
{
	return {
		$: 'a2',
		n: key,
		o: value
	};
});
var _VirtualDom_attribute = F2(function(key, value)
{
	return {
		$: 'a3',
		n: key,
		o: value
	};
});
var _VirtualDom_attributeNS = F3(function(namespace, key, value)
{
	return {
		$: 'a4',
		n: key,
		o: { f: namespace, o: value }
	};
});



// XSS ATTACK VECTOR CHECKS
//
// For some reason, tabs can appear in href protocols and it still works.
// So '\tjava\tSCRIPT:alert("!!!")' and 'javascript:alert("!!!")' are the same
// in practice. That is why _VirtualDom_RE_js and _VirtualDom_RE_js_html look
// so freaky.
//
// Pulling the regular expressions out to the top level gives a slight speed
// boost in small benchmarks (4-10%) but hoisting values to reduce allocation
// can be unpredictable in large programs where JIT may have a harder time with
// functions are not fully self-contained. The benefit is more that the js and
// js_html ones are so weird that I prefer to see them near each other.


var _VirtualDom_RE_script = /(^|:)script$/i;
var _VirtualDom_RE_on_formAction = /^(on|formAction$)/i;
var _VirtualDom_RE_js = /^[\0-\x20\s]*j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:/i;
var _VirtualDom_RE_js_html = /^[\0-\x20\s]*(j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t\s*:|d\s*a\s*t\s*a\s*:\s*t\s*e\s*x\s*t\s*\/\s*h\s*t\s*m\s*l\s*(,|;))/i;


function _VirtualDom_noScript(tag)
{
	return _VirtualDom_RE_script.test(tag) ? 'p' : tag;
}

function _VirtualDom_noOnOrFormAction(key)
{
	return _VirtualDom_RE_on_formAction.test(key) ? 'data-' + key : key;
}

function _VirtualDom_noInnerHtmlOrFormAction(key)
{
	return key == 'innerHTML' || key == 'outerHTML' || key == 'formAction' || key == '\x5F_proto_\x5F' ? 'data-' + key : key;
}

function _VirtualDom_noJavaScriptUri(value)
{
	return _VirtualDom_RE_js.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlUri(value)
{
	return _VirtualDom_RE_js_html.test(value)
		? /**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		: value;
}

function _VirtualDom_noJavaScriptOrHtmlJson(value)
{
	return (
		(typeof _Json_unwrap(value) === 'string' && _VirtualDom_RE_js_html.test(_Json_unwrap(value)))
		||
		(Array.isArray(_Json_unwrap(value)) && _VirtualDom_RE_js_html.test(String(_Json_unwrap(value))))
	)
		? _Json_wrap(
			/**/''//*//**_UNUSED/'javascript:alert("This is an XSS vector. Please use ports or web components instead.")'//*/
		) : value;
}



// MAP FACTS


var _VirtualDom_mapAttribute = F2(function(func, attr)
{
	return (attr.$ === 'a0')
		? A2(_VirtualDom_on, attr.n, _VirtualDom_mapHandler(func, attr.o))
		: attr;
});

function _VirtualDom_mapHandler(func, handler)
{
	var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

	// 0 = Normal
	// 1 = MayStopPropagation
	// 2 = MayPreventDefault
	// 3 = Custom

	return {
		$: handler.$,
		a:
			!tag
				? A2($elm$json$Json$Decode$map, func, handler.a)
				:
			A3($elm$json$Json$Decode$map2,
				tag < 3
					? _VirtualDom_mapEventTuple
					: _VirtualDom_mapEventRecord,
				$elm$json$Json$Decode$succeed(func),
				handler.a
			)
	};
}

var _VirtualDom_mapEventTuple = F2(function(func, tuple)
{
	return _Utils_Tuple2(func(tuple.a), tuple.b);
});

var _VirtualDom_mapEventRecord = F2(function(func, record)
{
	return {
		a5: func(record.a5),
		e6: record.e6,
		eV: record.eV
	}
});



// ORGANIZE FACTS


function _VirtualDom_organizeFacts(factList)
{
	for (var facts = {}; factList.b; factList = factList.b) // WHILE_CONS
	{
		var entry = factList.a;

		var tag = entry.$;
		var key = entry.n;
		var value = entry.o;

		if (tag === 'a2')
		{
			(key === 'className')
				? _VirtualDom_addClass(facts, key, _Json_unwrap(value))
				: facts[key] = _Json_unwrap(value);

			continue;
		}

		var subFacts = facts[tag] || (facts[tag] = {});
		(tag === 'a3' && key === 'class')
			? _VirtualDom_addClass(subFacts, key, value)
			: subFacts[key] = value;
	}

	return facts;
}

function _VirtualDom_addClass(object, key, newClass)
{
	var classes = object[key];
	object[key] = classes ? classes + ' ' + newClass : newClass;
}



// RENDER


function _VirtualDom_render(vNode, eventNode)
{
	var tag = vNode.$;

	if (tag === 5)
	{
		return _VirtualDom_render(vNode.k || (vNode.k = vNode.m()), eventNode);
	}

	if (tag === 0)
	{
		return _VirtualDom_doc.createTextNode(vNode.a);
	}

	if (tag === 4)
	{
		var subNode = vNode.k;
		var tagger = vNode.j;

		while (subNode.$ === 4)
		{
			typeof tagger !== 'object'
				? tagger = [tagger, subNode.j]
				: tagger.push(subNode.j);

			subNode = subNode.k;
		}

		var subEventRoot = { j: tagger, p: eventNode };
		var domNode = _VirtualDom_render(subNode, subEventRoot);
		domNode.elm_event_node_ref = subEventRoot;
		return domNode;
	}

	if (tag === 3)
	{
		var domNode = vNode.h(vNode.g);
		_VirtualDom_applyFacts(domNode, eventNode, vNode.d);
		return domNode;
	}

	// at this point `tag` must be 1 or 2

	var domNode = vNode.f
		? _VirtualDom_doc.createElementNS(vNode.f, vNode.c)
		: _VirtualDom_doc.createElement(vNode.c);

	if (_VirtualDom_divertHrefToApp && vNode.c == 'a')
	{
		domNode.addEventListener('click', _VirtualDom_divertHrefToApp(domNode));
	}

	_VirtualDom_applyFacts(domNode, eventNode, vNode.d);

	for (var kids = vNode.e, i = 0; i < kids.length; i++)
	{
		_VirtualDom_appendChild(domNode, _VirtualDom_render(tag === 1 ? kids[i] : kids[i].b, eventNode));
	}

	return domNode;
}



// APPLY FACTS


function _VirtualDom_applyFacts(domNode, eventNode, facts)
{
	for (var key in facts)
	{
		var value = facts[key];

		key === 'a1'
			? _VirtualDom_applyStyles(domNode, value)
			:
		key === 'a0'
			? _VirtualDom_applyEvents(domNode, eventNode, value)
			:
		key === 'a3'
			? _VirtualDom_applyAttrs(domNode, value)
			:
		key === 'a4'
			? _VirtualDom_applyAttrsNS(domNode, value)
			:
		((key !== 'value' && key !== 'checked') || domNode[key] !== value) && (domNode[key] = value);
	}
}



// APPLY STYLES


function _VirtualDom_applyStyles(domNode, styles)
{
	var domNodeStyle = domNode.style;

	for (var key in styles)
	{
		domNodeStyle[key] = styles[key];
	}
}



// APPLY ATTRS


function _VirtualDom_applyAttrs(domNode, attrs)
{
	for (var key in attrs)
	{
		var value = attrs[key];
		typeof value !== 'undefined'
			? domNode.setAttribute(key, value)
			: domNode.removeAttribute(key);
	}
}



// APPLY NAMESPACED ATTRS


function _VirtualDom_applyAttrsNS(domNode, nsAttrs)
{
	for (var key in nsAttrs)
	{
		var pair = nsAttrs[key];
		var namespace = pair.f;
		var value = pair.o;

		typeof value !== 'undefined'
			? domNode.setAttributeNS(namespace, key, value)
			: domNode.removeAttributeNS(namespace, key);
	}
}



// APPLY EVENTS


function _VirtualDom_applyEvents(domNode, eventNode, events)
{
	var allCallbacks = domNode.elmFs || (domNode.elmFs = {});

	for (var key in events)
	{
		var newHandler = events[key];
		var oldCallback = allCallbacks[key];

		if (!newHandler)
		{
			domNode.removeEventListener(key, oldCallback);
			allCallbacks[key] = undefined;
			continue;
		}

		if (oldCallback)
		{
			var oldHandler = oldCallback.q;
			if (oldHandler.$ === newHandler.$)
			{
				oldCallback.q = newHandler;
				continue;
			}
			domNode.removeEventListener(key, oldCallback);
		}

		oldCallback = _VirtualDom_makeCallback(eventNode, newHandler);
		domNode.addEventListener(key, oldCallback,
			_VirtualDom_passiveSupported
			&& { passive: $elm$virtual_dom$VirtualDom$toHandlerInt(newHandler) < 2 }
		);
		allCallbacks[key] = oldCallback;
	}
}



// PASSIVE EVENTS


var _VirtualDom_passiveSupported;

try
{
	window.addEventListener('t', null, Object.defineProperty({}, 'passive', {
		get: function() { _VirtualDom_passiveSupported = true; }
	}));
}
catch(e) {}



// EVENT HANDLERS


function _VirtualDom_makeCallback(eventNode, initialHandler)
{
	function callback(event)
	{
		var handler = callback.q;
		var result = _Json_runHelp(handler.a, event);

		if (!$elm$core$Result$isOk(result))
		{
			return;
		}

		var tag = $elm$virtual_dom$VirtualDom$toHandlerInt(handler);

		// 0 = Normal
		// 1 = MayStopPropagation
		// 2 = MayPreventDefault
		// 3 = Custom

		var value = result.a;
		var message = !tag ? value : tag < 3 ? value.a : value.a5;
		var stopPropagation = tag == 1 ? value.b : tag == 3 && value.e6;
		var currentEventNode = (
			stopPropagation && event.stopPropagation(),
			(tag == 2 ? value.b : tag == 3 && value.eV) && event.preventDefault(),
			eventNode
		);
		var tagger;
		var i;
		while (tagger = currentEventNode.j)
		{
			if (typeof tagger == 'function')
			{
				message = tagger(message);
			}
			else
			{
				for (var i = tagger.length; i--; )
				{
					message = tagger[i](message);
				}
			}
			currentEventNode = currentEventNode.p;
		}
		currentEventNode(message, stopPropagation); // stopPropagation implies isSync
	}

	callback.q = initialHandler;

	return callback;
}

function _VirtualDom_equalEvents(x, y)
{
	return x.$ == y.$ && _Json_equality(x.a, y.a);
}



// DIFF


// TODO: Should we do patches like in iOS?
//
// type Patch
//   = At Int Patch
//   | Batch (List Patch)
//   | Change ...
//
// How could it not be better?
//
function _VirtualDom_diff(x, y)
{
	var patches = [];
	_VirtualDom_diffHelp(x, y, patches, 0);
	return patches;
}


function _VirtualDom_pushPatch(patches, type, index, data)
{
	var patch = {
		$: type,
		r: index,
		s: data,
		t: undefined,
		u: undefined
	};
	patches.push(patch);
	return patch;
}


function _VirtualDom_diffHelp(x, y, patches, index)
{
	if (x === y)
	{
		return;
	}

	var xType = x.$;
	var yType = y.$;

	// Bail if you run into different types of nodes. Implies that the
	// structure has changed significantly and it's not worth a diff.
	if (xType !== yType)
	{
		if (xType === 1 && yType === 2)
		{
			y = _VirtualDom_dekey(y);
			yType = 1;
		}
		else
		{
			_VirtualDom_pushPatch(patches, 0, index, y);
			return;
		}
	}

	// Now we know that both nodes are the same $.
	switch (yType)
	{
		case 5:
			var xRefs = x.l;
			var yRefs = y.l;
			var i = xRefs.length;
			var same = i === yRefs.length;
			while (same && i--)
			{
				same = xRefs[i] === yRefs[i];
			}
			if (same)
			{
				y.k = x.k;
				return;
			}
			y.k = y.m();
			var subPatches = [];
			_VirtualDom_diffHelp(x.k, y.k, subPatches, 0);
			subPatches.length > 0 && _VirtualDom_pushPatch(patches, 1, index, subPatches);
			return;

		case 4:
			// gather nested taggers
			var xTaggers = x.j;
			var yTaggers = y.j;
			var nesting = false;

			var xSubNode = x.k;
			while (xSubNode.$ === 4)
			{
				nesting = true;

				typeof xTaggers !== 'object'
					? xTaggers = [xTaggers, xSubNode.j]
					: xTaggers.push(xSubNode.j);

				xSubNode = xSubNode.k;
			}

			var ySubNode = y.k;
			while (ySubNode.$ === 4)
			{
				nesting = true;

				typeof yTaggers !== 'object'
					? yTaggers = [yTaggers, ySubNode.j]
					: yTaggers.push(ySubNode.j);

				ySubNode = ySubNode.k;
			}

			// Just bail if different numbers of taggers. This implies the
			// structure of the virtual DOM has changed.
			if (nesting && xTaggers.length !== yTaggers.length)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			// check if taggers are "the same"
			if (nesting ? !_VirtualDom_pairwiseRefEqual(xTaggers, yTaggers) : xTaggers !== yTaggers)
			{
				_VirtualDom_pushPatch(patches, 2, index, yTaggers);
			}

			// diff everything below the taggers
			_VirtualDom_diffHelp(xSubNode, ySubNode, patches, index + 1);
			return;

		case 0:
			if (x.a !== y.a)
			{
				_VirtualDom_pushPatch(patches, 3, index, y.a);
			}
			return;

		case 1:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKids);
			return;

		case 2:
			_VirtualDom_diffNodes(x, y, patches, index, _VirtualDom_diffKeyedKids);
			return;

		case 3:
			if (x.h !== y.h)
			{
				_VirtualDom_pushPatch(patches, 0, index, y);
				return;
			}

			var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
			factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

			var patch = y.i(x.g, y.g);
			patch && _VirtualDom_pushPatch(patches, 5, index, patch);

			return;
	}
}

// assumes the incoming arrays are the same length
function _VirtualDom_pairwiseRefEqual(as, bs)
{
	for (var i = 0; i < as.length; i++)
	{
		if (as[i] !== bs[i])
		{
			return false;
		}
	}

	return true;
}

function _VirtualDom_diffNodes(x, y, patches, index, diffKids)
{
	// Bail if obvious indicators have changed. Implies more serious
	// structural changes such that it's not worth it to diff.
	if (x.c !== y.c || x.f !== y.f)
	{
		_VirtualDom_pushPatch(patches, 0, index, y);
		return;
	}

	var factsDiff = _VirtualDom_diffFacts(x.d, y.d);
	factsDiff && _VirtualDom_pushPatch(patches, 4, index, factsDiff);

	diffKids(x, y, patches, index);
}



// DIFF FACTS


// TODO Instead of creating a new diff object, it's possible to just test if
// there *is* a diff. During the actual patch, do the diff again and make the
// modifications directly. This way, there's no new allocations. Worth it?
function _VirtualDom_diffFacts(x, y, category)
{
	var diff;

	// look for changes and removals
	for (var xKey in x)
	{
		if (xKey === 'a1' || xKey === 'a0' || xKey === 'a3' || xKey === 'a4')
		{
			var subDiff = _VirtualDom_diffFacts(x[xKey], y[xKey] || {}, xKey);
			if (subDiff)
			{
				diff = diff || {};
				diff[xKey] = subDiff;
			}
			continue;
		}

		// remove if not in the new facts
		if (!(xKey in y))
		{
			diff = diff || {};
			diff[xKey] =
				!category
					? (typeof x[xKey] === 'string' ? '' : null)
					:
				(category === 'a1')
					? ''
					:
				(category === 'a0' || category === 'a3')
					? undefined
					:
				{ f: x[xKey].f, o: undefined };

			continue;
		}

		var xValue = x[xKey];
		var yValue = y[xKey];

		// reference equal, so don't worry about it
		if (xValue === yValue && xKey !== 'value' && xKey !== 'checked'
			|| category === 'a0' && _VirtualDom_equalEvents(xValue, yValue))
		{
			continue;
		}

		diff = diff || {};
		diff[xKey] = yValue;
	}

	// add new stuff
	for (var yKey in y)
	{
		if (!(yKey in x))
		{
			diff = diff || {};
			diff[yKey] = y[yKey];
		}
	}

	return diff;
}



// DIFF KIDS


function _VirtualDom_diffKids(xParent, yParent, patches, index)
{
	var xKids = xParent.e;
	var yKids = yParent.e;

	var xLen = xKids.length;
	var yLen = yKids.length;

	// FIGURE OUT IF THERE ARE INSERTS OR REMOVALS

	if (xLen > yLen)
	{
		_VirtualDom_pushPatch(patches, 6, index, {
			v: yLen,
			i: xLen - yLen
		});
	}
	else if (xLen < yLen)
	{
		_VirtualDom_pushPatch(patches, 7, index, {
			v: xLen,
			e: yKids
		});
	}

	// PAIRWISE DIFF EVERYTHING ELSE

	for (var minLen = xLen < yLen ? xLen : yLen, i = 0; i < minLen; i++)
	{
		var xKid = xKids[i];
		_VirtualDom_diffHelp(xKid, yKids[i], patches, ++index);
		index += xKid.b || 0;
	}
}



// KEYED DIFF


function _VirtualDom_diffKeyedKids(xParent, yParent, patches, rootIndex)
{
	var localPatches = [];

	var changes = {}; // Dict String Entry
	var inserts = []; // Array { index : Int, entry : Entry }
	// type Entry = { tag : String, vnode : VNode, index : Int, data : _ }

	var xKids = xParent.e;
	var yKids = yParent.e;
	var xLen = xKids.length;
	var yLen = yKids.length;
	var xIndex = 0;
	var yIndex = 0;

	var index = rootIndex;

	while (xIndex < xLen && yIndex < yLen)
	{
		var x = xKids[xIndex];
		var y = yKids[yIndex];

		var xKey = x.a;
		var yKey = y.a;
		var xNode = x.b;
		var yNode = y.b;

		var newMatch = undefined;
		var oldMatch = undefined;

		// check if keys match

		if (xKey === yKey)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNode, localPatches, index);
			index += xNode.b || 0;

			xIndex++;
			yIndex++;
			continue;
		}

		// look ahead 1 to detect insertions and removals.

		var xNext = xKids[xIndex + 1];
		var yNext = yKids[yIndex + 1];

		if (xNext)
		{
			var xNextKey = xNext.a;
			var xNextNode = xNext.b;
			oldMatch = yKey === xNextKey;
		}

		if (yNext)
		{
			var yNextKey = yNext.a;
			var yNextNode = yNext.b;
			newMatch = xKey === yNextKey;
		}


		// swap x and y
		if (newMatch && oldMatch)
		{
			index++;
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			_VirtualDom_insertNode(changes, localPatches, xKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNextNode, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		// insert y
		if (newMatch)
		{
			index++;
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			_VirtualDom_diffHelp(xNode, yNextNode, localPatches, index);
			index += xNode.b || 0;

			xIndex += 1;
			yIndex += 2;
			continue;
		}

		// remove x
		if (oldMatch)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 1;
			continue;
		}

		// remove x, insert y
		if (xNext && xNextKey === yNextKey)
		{
			index++;
			_VirtualDom_removeNode(changes, localPatches, xKey, xNode, index);
			_VirtualDom_insertNode(changes, localPatches, yKey, yNode, yIndex, inserts);
			index += xNode.b || 0;

			index++;
			_VirtualDom_diffHelp(xNextNode, yNextNode, localPatches, index);
			index += xNextNode.b || 0;

			xIndex += 2;
			yIndex += 2;
			continue;
		}

		break;
	}

	// eat up any remaining nodes with removeNode and insertNode

	while (xIndex < xLen)
	{
		index++;
		var x = xKids[xIndex];
		var xNode = x.b;
		_VirtualDom_removeNode(changes, localPatches, x.a, xNode, index);
		index += xNode.b || 0;
		xIndex++;
	}

	while (yIndex < yLen)
	{
		var endInserts = endInserts || [];
		var y = yKids[yIndex];
		_VirtualDom_insertNode(changes, localPatches, y.a, y.b, undefined, endInserts);
		yIndex++;
	}

	if (localPatches.length > 0 || inserts.length > 0 || endInserts)
	{
		_VirtualDom_pushPatch(patches, 8, rootIndex, {
			w: localPatches,
			x: inserts,
			y: endInserts
		});
	}
}



// CHANGES FROM KEYED DIFF


var _VirtualDom_POSTFIX = '_elmW6BL';


function _VirtualDom_insertNode(changes, localPatches, key, vnode, yIndex, inserts)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		entry = {
			c: 0,
			z: vnode,
			r: yIndex,
			s: undefined
		};

		inserts.push({ r: yIndex, A: entry });
		changes[key] = entry;

		return;
	}

	// this key was removed earlier, a match!
	if (entry.c === 1)
	{
		inserts.push({ r: yIndex, A: entry });

		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(entry.z, vnode, subPatches, entry.r);
		entry.r = yIndex;
		entry.s.s = {
			w: subPatches,
			A: entry
		};

		return;
	}

	// this key has already been inserted or moved, a duplicate!
	_VirtualDom_insertNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, yIndex, inserts);
}


function _VirtualDom_removeNode(changes, localPatches, key, vnode, index)
{
	var entry = changes[key];

	// never seen this key before
	if (!entry)
	{
		var patch = _VirtualDom_pushPatch(localPatches, 9, index, undefined);

		changes[key] = {
			c: 1,
			z: vnode,
			r: index,
			s: patch
		};

		return;
	}

	// this key was inserted earlier, a match!
	if (entry.c === 0)
	{
		entry.c = 2;
		var subPatches = [];
		_VirtualDom_diffHelp(vnode, entry.z, subPatches, index);

		_VirtualDom_pushPatch(localPatches, 9, index, {
			w: subPatches,
			A: entry
		});

		return;
	}

	// this key has already been removed or moved, a duplicate!
	_VirtualDom_removeNode(changes, localPatches, key + _VirtualDom_POSTFIX, vnode, index);
}



// ADD DOM NODES
//
// Each DOM node has an "index" assigned in order of traversal. It is important
// to minimize our crawl over the actual DOM, so these indexes (along with the
// descendantsCount of virtual nodes) let us skip touching entire subtrees of
// the DOM if we know there are no patches there.


function _VirtualDom_addDomNodes(domNode, vNode, patches, eventNode)
{
	_VirtualDom_addDomNodesHelp(domNode, vNode, patches, 0, 0, vNode.b, eventNode);
}


// assumes `patches` is non-empty and indexes increase monotonically.
function _VirtualDom_addDomNodesHelp(domNode, vNode, patches, i, low, high, eventNode)
{
	var patch = patches[i];
	var index = patch.r;

	while (index === low)
	{
		var patchType = patch.$;

		if (patchType === 1)
		{
			_VirtualDom_addDomNodes(domNode, vNode.k, patch.s, eventNode);
		}
		else if (patchType === 8)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var subPatches = patch.s.w;
			if (subPatches.length > 0)
			{
				_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
			}
		}
		else if (patchType === 9)
		{
			patch.t = domNode;
			patch.u = eventNode;

			var data = patch.s;
			if (data)
			{
				data.A.s = domNode;
				var subPatches = data.w;
				if (subPatches.length > 0)
				{
					_VirtualDom_addDomNodesHelp(domNode, vNode, subPatches, 0, low, high, eventNode);
				}
			}
		}
		else
		{
			patch.t = domNode;
			patch.u = eventNode;
		}

		i++;

		if (!(patch = patches[i]) || (index = patch.r) > high)
		{
			return i;
		}
	}

	var tag = vNode.$;

	if (tag === 4)
	{
		var subNode = vNode.k;

		while (subNode.$ === 4)
		{
			subNode = subNode.k;
		}

		return _VirtualDom_addDomNodesHelp(domNode, subNode, patches, i, low + 1, high, domNode.elm_event_node_ref);
	}

	// tag must be 1 or 2 at this point

	var vKids = vNode.e;
	var childNodes = domNode.childNodes;
	for (var j = 0; j < vKids.length; j++)
	{
		low++;
		var vKid = tag === 1 ? vKids[j] : vKids[j].b;
		var nextLow = low + (vKid.b || 0);
		if (low <= index && index <= nextLow)
		{
			i = _VirtualDom_addDomNodesHelp(childNodes[j], vKid, patches, i, low, nextLow, eventNode);
			if (!(patch = patches[i]) || (index = patch.r) > high)
			{
				return i;
			}
		}
		low = nextLow;
	}
	return i;
}



// APPLY PATCHES


function _VirtualDom_applyPatches(rootDomNode, oldVirtualNode, patches, eventNode)
{
	if (patches.length === 0)
	{
		return rootDomNode;
	}

	_VirtualDom_addDomNodes(rootDomNode, oldVirtualNode, patches, eventNode);
	return _VirtualDom_applyPatchesHelp(rootDomNode, patches);
}

function _VirtualDom_applyPatchesHelp(rootDomNode, patches)
{
	for (var i = 0; i < patches.length; i++)
	{
		var patch = patches[i];
		var localDomNode = patch.t
		var newNode = _VirtualDom_applyPatch(localDomNode, patch);
		if (localDomNode === rootDomNode)
		{
			rootDomNode = newNode;
		}
	}
	return rootDomNode;
}

function _VirtualDom_applyPatch(domNode, patch)
{
	switch (patch.$)
	{
		case 0:
			return _VirtualDom_applyPatchRedraw(domNode, patch.s, patch.u);

		case 4:
			_VirtualDom_applyFacts(domNode, patch.u, patch.s);
			return domNode;

		case 3:
			domNode.replaceData(0, domNode.length, patch.s);
			return domNode;

		case 1:
			return _VirtualDom_applyPatchesHelp(domNode, patch.s);

		case 2:
			if (domNode.elm_event_node_ref)
			{
				domNode.elm_event_node_ref.j = patch.s;
			}
			else
			{
				domNode.elm_event_node_ref = { j: patch.s, p: patch.u };
			}
			return domNode;

		case 6:
			var data = patch.s;
			for (var i = 0; i < data.i; i++)
			{
				domNode.removeChild(domNode.childNodes[data.v]);
			}
			return domNode;

		case 7:
			var data = patch.s;
			var kids = data.e;
			var i = data.v;
			var theEnd = domNode.childNodes[i];
			for (; i < kids.length; i++)
			{
				domNode.insertBefore(_VirtualDom_render(kids[i], patch.u), theEnd);
			}
			return domNode;

		case 9:
			var data = patch.s;
			if (!data)
			{
				domNode.parentNode.removeChild(domNode);
				return domNode;
			}
			var entry = data.A;
			if (typeof entry.r !== 'undefined')
			{
				domNode.parentNode.removeChild(domNode);
			}
			entry.s = _VirtualDom_applyPatchesHelp(domNode, data.w);
			return domNode;

		case 8:
			return _VirtualDom_applyPatchReorder(domNode, patch);

		case 5:
			return patch.s(domNode);

		default:
			_Debug_crash(10); // 'Ran into an unknown patch!'
	}
}


function _VirtualDom_applyPatchRedraw(domNode, vNode, eventNode)
{
	var parentNode = domNode.parentNode;
	var newNode = _VirtualDom_render(vNode, eventNode);

	if (!newNode.elm_event_node_ref)
	{
		newNode.elm_event_node_ref = domNode.elm_event_node_ref;
	}

	if (parentNode && newNode !== domNode)
	{
		parentNode.replaceChild(newNode, domNode);
	}
	return newNode;
}


function _VirtualDom_applyPatchReorder(domNode, patch)
{
	var data = patch.s;

	// remove end inserts
	var frag = _VirtualDom_applyPatchReorderEndInsertsHelp(data.y, patch);

	// removals
	domNode = _VirtualDom_applyPatchesHelp(domNode, data.w);

	// inserts
	var inserts = data.x;
	for (var i = 0; i < inserts.length; i++)
	{
		var insert = inserts[i];
		var entry = insert.A;
		var node = entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u);
		domNode.insertBefore(node, domNode.childNodes[insert.r]);
	}

	// add end inserts
	if (frag)
	{
		_VirtualDom_appendChild(domNode, frag);
	}

	return domNode;
}


function _VirtualDom_applyPatchReorderEndInsertsHelp(endInserts, patch)
{
	if (!endInserts)
	{
		return;
	}

	var frag = _VirtualDom_doc.createDocumentFragment();
	for (var i = 0; i < endInserts.length; i++)
	{
		var insert = endInserts[i];
		var entry = insert.A;
		_VirtualDom_appendChild(frag, entry.c === 2
			? entry.s
			: _VirtualDom_render(entry.z, patch.u)
		);
	}
	return frag;
}


function _VirtualDom_virtualize(node)
{
	// TEXT NODES

	if (node.nodeType === 3)
	{
		return _VirtualDom_text(node.textContent);
	}


	// WEIRD NODES

	if (node.nodeType !== 1)
	{
		return _VirtualDom_text('');
	}


	// ELEMENT NODES

	var attrList = _List_Nil;
	var attrs = node.attributes;
	for (var i = attrs.length; i--; )
	{
		var attr = attrs[i];
		var name = attr.name;
		var value = attr.value;
		attrList = _List_Cons( A2(_VirtualDom_attribute, name, value), attrList );
	}

	var tag = node.tagName.toLowerCase();
	var kidList = _List_Nil;
	var kids = node.childNodes;

	for (var i = kids.length; i--; )
	{
		kidList = _List_Cons(_VirtualDom_virtualize(kids[i]), kidList);
	}
	return A3(_VirtualDom_node, tag, attrList, kidList);
}

function _VirtualDom_dekey(keyedNode)
{
	var keyedKids = keyedNode.e;
	var len = keyedKids.length;
	var kids = new Array(len);
	for (var i = 0; i < len; i++)
	{
		kids[i] = keyedKids[i].b;
	}

	return {
		$: 1,
		c: keyedNode.c,
		d: keyedNode.d,
		e: kids,
		f: keyedNode.f,
		b: keyedNode.b
	};
}




// ELEMENT


var _Debugger_element;

var _Browser_element = _Debugger_element || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.hX,
		impl.iT,
		impl.iI,
		function(sendToApp, initialModel) {
			var view = impl.iY;
			/**/
			var domNode = args['node'];
			//*/
			/**_UNUSED/
			var domNode = args && args['node'] ? args['node'] : _Debug_crash(0);
			//*/
			var currNode = _VirtualDom_virtualize(domNode);

			return _Browser_makeAnimator(initialModel, function(model)
			{
				var nextNode = view(model);
				var patches = _VirtualDom_diff(currNode, nextNode);
				domNode = _VirtualDom_applyPatches(domNode, currNode, patches, sendToApp);
				currNode = nextNode;
			});
		}
	);
});



// DOCUMENT


var _Debugger_document;

var _Browser_document = _Debugger_document || F4(function(impl, flagDecoder, debugMetadata, args)
{
	return _Platform_initialize(
		flagDecoder,
		args,
		impl.hX,
		impl.iT,
		impl.iI,
		function(sendToApp, initialModel) {
			var divertHrefToApp = impl.e1 && impl.e1(sendToApp)
			var view = impl.iY;
			var title = _VirtualDom_doc.title;
			var bodyNode = _VirtualDom_doc.body;
			var currNode = _VirtualDom_virtualize(bodyNode);
			return _Browser_makeAnimator(initialModel, function(model)
			{
				_VirtualDom_divertHrefToApp = divertHrefToApp;
				var doc = view(model);
				var nextNode = _VirtualDom_node('body')(_List_Nil)(doc.ft);
				var patches = _VirtualDom_diff(currNode, nextNode);
				bodyNode = _VirtualDom_applyPatches(bodyNode, currNode, patches, sendToApp);
				currNode = nextNode;
				_VirtualDom_divertHrefToApp = 0;
				(title !== doc.iN) && (_VirtualDom_doc.title = title = doc.iN);
			});
		}
	);
});



// ANIMATION


var _Browser_cancelAnimationFrame =
	typeof cancelAnimationFrame !== 'undefined'
		? cancelAnimationFrame
		: function(id) { clearTimeout(id); };

var _Browser_requestAnimationFrame =
	typeof requestAnimationFrame !== 'undefined'
		? requestAnimationFrame
		: function(callback) { return setTimeout(callback, 1000 / 60); };


function _Browser_makeAnimator(model, draw)
{
	draw(model);

	var state = 0;

	function updateIfNeeded()
	{
		state = state === 1
			? 0
			: ( _Browser_requestAnimationFrame(updateIfNeeded), draw(model), 1 );
	}

	return function(nextModel, isSync)
	{
		model = nextModel;

		isSync
			? ( draw(model),
				state === 2 && (state = 1)
				)
			: ( state === 0 && _Browser_requestAnimationFrame(updateIfNeeded),
				state = 2
				);
	};
}



// APPLICATION


function _Browser_application(impl)
{
	var onUrlChange = impl.is;
	var onUrlRequest = impl.it;
	var key = function() { key.a(onUrlChange(_Browser_getUrl())); };

	return _Browser_document({
		e1: function(sendToApp)
		{
			key.a = sendToApp;
			_Browser_window.addEventListener('popstate', key);
			_Browser_window.navigator.userAgent.indexOf('Trident') < 0 || _Browser_window.addEventListener('hashchange', key);

			return F2(function(domNode, event)
			{
				if (!event.ctrlKey && !event.metaKey && !event.shiftKey && event.button < 1 && !domNode.target && !domNode.hasAttribute('download'))
				{
					event.preventDefault();
					var href = domNode.href;
					var curr = _Browser_getUrl();
					var next = $elm$url$Url$fromString(href).a;
					sendToApp(onUrlRequest(
						(next
							&& curr.gF === next.gF
							&& curr.fP === next.fP
							&& curr.gC.a === next.gC.a
						)
							? $elm$browser$Browser$Internal(next)
							: $elm$browser$Browser$External(href)
					));
				}
			});
		},
		hX: function(flags)
		{
			return A3(impl.hX, flags, _Browser_getUrl(), key);
		},
		iY: impl.iY,
		iT: impl.iT,
		iI: impl.iI
	});
}

function _Browser_getUrl()
{
	return $elm$url$Url$fromString(_VirtualDom_doc.location.href).a || _Debug_crash(1);
}

var _Browser_go = F2(function(key, n)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		n && history.go(n);
		key();
	}));
});

var _Browser_pushUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.pushState({}, '', url);
		key();
	}));
});

var _Browser_replaceUrl = F2(function(key, url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function() {
		history.replaceState({}, '', url);
		key();
	}));
});



// GLOBAL EVENTS


var _Browser_fakeNode = { addEventListener: function() {}, removeEventListener: function() {} };
var _Browser_doc = typeof document !== 'undefined' ? document : _Browser_fakeNode;
var _Browser_window = typeof window !== 'undefined' ? window : _Browser_fakeNode;

var _Browser_on = F3(function(node, eventName, sendToSelf)
{
	return _Scheduler_spawn(_Scheduler_binding(function(callback)
	{
		function handler(event)	{ _Scheduler_rawSpawn(sendToSelf(event)); }
		node.addEventListener(eventName, handler, _VirtualDom_passiveSupported && { passive: true });
		return function() { node.removeEventListener(eventName, handler); };
	}));
});

var _Browser_decodeEvent = F2(function(decoder, event)
{
	var result = _Json_runHelp(decoder, event);
	return $elm$core$Result$isOk(result) ? $elm$core$Maybe$Just(result.a) : $elm$core$Maybe$Nothing;
});



// PAGE VISIBILITY


function _Browser_visibilityInfo()
{
	return (typeof _VirtualDom_doc.hidden !== 'undefined')
		? { fO: 'hidden', hm: 'visibilitychange' }
		:
	(typeof _VirtualDom_doc.mozHidden !== 'undefined')
		? { fO: 'mozHidden', hm: 'mozvisibilitychange' }
		:
	(typeof _VirtualDom_doc.msHidden !== 'undefined')
		? { fO: 'msHidden', hm: 'msvisibilitychange' }
		:
	(typeof _VirtualDom_doc.webkitHidden !== 'undefined')
		? { fO: 'webkitHidden', hm: 'webkitvisibilitychange' }
		: { fO: 'hidden', hm: 'visibilitychange' };
}



// ANIMATION FRAMES


function _Browser_rAF()
{
	return _Scheduler_binding(function(callback)
	{
		var id = _Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(Date.now()));
		});

		return function() {
			_Browser_cancelAnimationFrame(id);
		};
	});
}


function _Browser_now()
{
	return _Scheduler_binding(function(callback)
	{
		callback(_Scheduler_succeed(Date.now()));
	});
}



// DOM STUFF


function _Browser_withNode(id, doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			var node = document.getElementById(id);
			callback(node
				? _Scheduler_succeed(doStuff(node))
				: _Scheduler_fail($elm$browser$Browser$Dom$NotFound(id))
			);
		});
	});
}


function _Browser_withWindow(doStuff)
{
	return _Scheduler_binding(function(callback)
	{
		_Browser_requestAnimationFrame(function() {
			callback(_Scheduler_succeed(doStuff()));
		});
	});
}


// FOCUS and BLUR


var _Browser_call = F2(function(functionName, id)
{
	return _Browser_withNode(id, function(node) {
		node[functionName]();
		return _Utils_Tuple0;
	});
});



// WINDOW VIEWPORT


function _Browser_getViewport()
{
	return {
		gL: _Browser_getScene(),
		g7: {
			cm: _Browser_window.pageXOffset,
			cn: _Browser_window.pageYOffset,
			aZ: _Browser_doc.documentElement.clientWidth,
			bn: _Browser_doc.documentElement.clientHeight
		}
	};
}

function _Browser_getScene()
{
	var body = _Browser_doc.body;
	var elem = _Browser_doc.documentElement;
	return {
		aZ: Math.max(body.scrollWidth, body.offsetWidth, elem.scrollWidth, elem.offsetWidth, elem.clientWidth),
		bn: Math.max(body.scrollHeight, body.offsetHeight, elem.scrollHeight, elem.offsetHeight, elem.clientHeight)
	};
}

var _Browser_setViewport = F2(function(x, y)
{
	return _Browser_withWindow(function()
	{
		_Browser_window.scroll(x, y);
		return _Utils_Tuple0;
	});
});



// ELEMENT VIEWPORT


function _Browser_getViewportOf(id)
{
	return _Browser_withNode(id, function(node)
	{
		return {
			gL: {
				aZ: node.scrollWidth,
				bn: node.scrollHeight
			},
			g7: {
				cm: node.scrollLeft,
				cn: node.scrollTop,
				aZ: node.clientWidth,
				bn: node.clientHeight
			}
		};
	});
}


var _Browser_setViewportOf = F3(function(id, x, y)
{
	return _Browser_withNode(id, function(node)
	{
		node.scrollLeft = x;
		node.scrollTop = y;
		return _Utils_Tuple0;
	});
});



// ELEMENT


function _Browser_getElement(id)
{
	return _Browser_withNode(id, function(node)
	{
		var rect = node.getBoundingClientRect();
		var x = _Browser_window.pageXOffset;
		var y = _Browser_window.pageYOffset;
		return {
			gL: _Browser_getScene(),
			g7: {
				cm: x,
				cn: y,
				aZ: _Browser_doc.documentElement.clientWidth,
				bn: _Browser_doc.documentElement.clientHeight
			},
			ei: {
				cm: x + rect.left,
				cn: y + rect.top,
				aZ: rect.width,
				bn: rect.height
			}
		};
	});
}



// LOAD and RELOAD


function _Browser_reload(skipCache)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		_VirtualDom_doc.location.reload(skipCache);
	}));
}

function _Browser_load(url)
{
	return A2($elm$core$Task$perform, $elm$core$Basics$never, _Scheduler_binding(function(callback)
	{
		try
		{
			_Browser_window.location = url;
		}
		catch(err)
		{
			// Only Firefox can throw a NS_ERROR_MALFORMED_URI exception here.
			// Other browsers reload the page, so let's be consistent about that.
			_VirtualDom_doc.location.reload(false);
		}
	}));
}



var _Bitwise_and = F2(function(a, b)
{
	return a & b;
});

var _Bitwise_or = F2(function(a, b)
{
	return a | b;
});

var _Bitwise_xor = F2(function(a, b)
{
	return a ^ b;
});

function _Bitwise_complement(a)
{
	return ~a;
};

var _Bitwise_shiftLeftBy = F2(function(offset, a)
{
	return a << offset;
});

var _Bitwise_shiftRightBy = F2(function(offset, a)
{
	return a >> offset;
});

var _Bitwise_shiftRightZfBy = F2(function(offset, a)
{
	return a >>> offset;
});


/*
 * Copyright (c) 2010 Mozilla Corporation
 * Copyright (c) 2010 Vladimir Vukicevic
 * Copyright (c) 2013 John Mayer
 * Copyright (c) 2018 Andrey Kuzmin
 *
 * Permission is hereby granted, free of charge, to any person
 * obtaining a copy of this software and associated documentation
 * files (the "Software"), to deal in the Software without
 * restriction, including without limitation the rights to use,
 * copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the
 * Software is furnished to do so, subject to the following
 * conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES
 * OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
 * HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
 * WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
 * FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
 * OTHER DEALINGS IN THE SOFTWARE.
 */

// Vector2

var _MJS_v2 = F2(function(x, y) {
    return new Float64Array([x, y]);
});

var _MJS_v2getX = function(a) {
    return a[0];
};

var _MJS_v2getY = function(a) {
    return a[1];
};

var _MJS_v2setX = F2(function(x, a) {
    return new Float64Array([x, a[1]]);
});

var _MJS_v2setY = F2(function(y, a) {
    return new Float64Array([a[0], y]);
});

var _MJS_v2toRecord = function(a) {
    return { cm: a[0], cn: a[1] };
};

var _MJS_v2fromRecord = function(r) {
    return new Float64Array([r.cm, r.cn]);
};

var _MJS_v2add = F2(function(a, b) {
    var r = new Float64Array(2);
    r[0] = a[0] + b[0];
    r[1] = a[1] + b[1];
    return r;
});

var _MJS_v2sub = F2(function(a, b) {
    var r = new Float64Array(2);
    r[0] = a[0] - b[0];
    r[1] = a[1] - b[1];
    return r;
});

var _MJS_v2negate = function(a) {
    var r = new Float64Array(2);
    r[0] = -a[0];
    r[1] = -a[1];
    return r;
};

var _MJS_v2direction = F2(function(a, b) {
    var r = new Float64Array(2);
    r[0] = a[0] - b[0];
    r[1] = a[1] - b[1];
    var im = 1.0 / _MJS_v2lengthLocal(r);
    r[0] = r[0] * im;
    r[1] = r[1] * im;
    return r;
});

function _MJS_v2lengthLocal(a) {
    return Math.sqrt(a[0] * a[0] + a[1] * a[1]);
}
var _MJS_v2length = _MJS_v2lengthLocal;

var _MJS_v2lengthSquared = function(a) {
    return a[0] * a[0] + a[1] * a[1];
};

var _MJS_v2distance = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    return Math.sqrt(dx * dx + dy * dy);
});

var _MJS_v2distanceSquared = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    return dx * dx + dy * dy;
});

var _MJS_v2normalize = function(a) {
    var r = new Float64Array(2);
    var im = 1.0 / _MJS_v2lengthLocal(a);
    r[0] = a[0] * im;
    r[1] = a[1] * im;
    return r;
};

var _MJS_v2scale = F2(function(k, a) {
    var r = new Float64Array(2);
    r[0] = a[0] * k;
    r[1] = a[1] * k;
    return r;
});

var _MJS_v2dot = F2(function(a, b) {
    return a[0] * b[0] + a[1] * b[1];
});

// Vector3

var _MJS_v3temp1Local = new Float64Array(3);
var _MJS_v3temp2Local = new Float64Array(3);
var _MJS_v3temp3Local = new Float64Array(3);

var _MJS_v3 = F3(function(x, y, z) {
    return new Float64Array([x, y, z]);
});

var _MJS_v3getX = function(a) {
    return a[0];
};

var _MJS_v3getY = function(a) {
    return a[1];
};

var _MJS_v3getZ = function(a) {
    return a[2];
};

var _MJS_v3setX = F2(function(x, a) {
    return new Float64Array([x, a[1], a[2]]);
});

var _MJS_v3setY = F2(function(y, a) {
    return new Float64Array([a[0], y, a[2]]);
});

var _MJS_v3setZ = F2(function(z, a) {
    return new Float64Array([a[0], a[1], z]);
});

var _MJS_v3toRecord = function(a) {
    return { cm: a[0], cn: a[1], Z: a[2] };
};

var _MJS_v3fromRecord = function(r) {
    return new Float64Array([r.cm, r.cn, r.Z]);
};

var _MJS_v3add = F2(function(a, b) {
    var r = new Float64Array(3);
    r[0] = a[0] + b[0];
    r[1] = a[1] + b[1];
    r[2] = a[2] + b[2];
    return r;
});

function _MJS_v3subLocal(a, b, r) {
    if (r === undefined) {
        r = new Float64Array(3);
    }
    r[0] = a[0] - b[0];
    r[1] = a[1] - b[1];
    r[2] = a[2] - b[2];
    return r;
}
var _MJS_v3sub = F2(_MJS_v3subLocal);

var _MJS_v3negate = function(a) {
    var r = new Float64Array(3);
    r[0] = -a[0];
    r[1] = -a[1];
    r[2] = -a[2];
    return r;
};

function _MJS_v3directionLocal(a, b, r) {
    if (r === undefined) {
        r = new Float64Array(3);
    }
    return _MJS_v3normalizeLocal(_MJS_v3subLocal(a, b, r), r);
}
var _MJS_v3direction = F2(_MJS_v3directionLocal);

function _MJS_v3lengthLocal(a) {
    return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
}
var _MJS_v3length = _MJS_v3lengthLocal;

var _MJS_v3lengthSquared = function(a) {
    return a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
};

var _MJS_v3distance = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    var dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
});

var _MJS_v3distanceSquared = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    var dz = a[2] - b[2];
    return dx * dx + dy * dy + dz * dz;
});

function _MJS_v3normalizeLocal(a, r) {
    if (r === undefined) {
        r = new Float64Array(3);
    }
    var im = 1.0 / _MJS_v3lengthLocal(a);
    r[0] = a[0] * im;
    r[1] = a[1] * im;
    r[2] = a[2] * im;
    return r;
}
var _MJS_v3normalize = _MJS_v3normalizeLocal;

var _MJS_v3scale = F2(function(k, a) {
    return new Float64Array([a[0] * k, a[1] * k, a[2] * k]);
});

var _MJS_v3dotLocal = function(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
};
var _MJS_v3dot = F2(_MJS_v3dotLocal);

function _MJS_v3crossLocal(a, b, r) {
    if (r === undefined) {
        r = new Float64Array(3);
    }
    r[0] = a[1] * b[2] - a[2] * b[1];
    r[1] = a[2] * b[0] - a[0] * b[2];
    r[2] = a[0] * b[1] - a[1] * b[0];
    return r;
}
var _MJS_v3cross = F2(_MJS_v3crossLocal);

var _MJS_v3mul4x4 = F2(function(m, v) {
    var w;
    var tmp = _MJS_v3temp1Local;
    var r = new Float64Array(3);

    tmp[0] = m[3];
    tmp[1] = m[7];
    tmp[2] = m[11];
    w = _MJS_v3dotLocal(v, tmp) + m[15];
    tmp[0] = m[0];
    tmp[1] = m[4];
    tmp[2] = m[8];
    r[0] = (_MJS_v3dotLocal(v, tmp) + m[12]) / w;
    tmp[0] = m[1];
    tmp[1] = m[5];
    tmp[2] = m[9];
    r[1] = (_MJS_v3dotLocal(v, tmp) + m[13]) / w;
    tmp[0] = m[2];
    tmp[1] = m[6];
    tmp[2] = m[10];
    r[2] = (_MJS_v3dotLocal(v, tmp) + m[14]) / w;
    return r;
});

// Vector4

var _MJS_v4 = F4(function(x, y, z, w) {
    return new Float64Array([x, y, z, w]);
});

var _MJS_v4getX = function(a) {
    return a[0];
};

var _MJS_v4getY = function(a) {
    return a[1];
};

var _MJS_v4getZ = function(a) {
    return a[2];
};

var _MJS_v4getW = function(a) {
    return a[3];
};

var _MJS_v4setX = F2(function(x, a) {
    return new Float64Array([x, a[1], a[2], a[3]]);
});

var _MJS_v4setY = F2(function(y, a) {
    return new Float64Array([a[0], y, a[2], a[3]]);
});

var _MJS_v4setZ = F2(function(z, a) {
    return new Float64Array([a[0], a[1], z, a[3]]);
});

var _MJS_v4setW = F2(function(w, a) {
    return new Float64Array([a[0], a[1], a[2], w]);
});

var _MJS_v4toRecord = function(a) {
    return { cm: a[0], cn: a[1], Z: a[2], d0: a[3] };
};

var _MJS_v4fromRecord = function(r) {
    return new Float64Array([r.cm, r.cn, r.Z, r.d0]);
};

var _MJS_v4add = F2(function(a, b) {
    var r = new Float64Array(4);
    r[0] = a[0] + b[0];
    r[1] = a[1] + b[1];
    r[2] = a[2] + b[2];
    r[3] = a[3] + b[3];
    return r;
});

var _MJS_v4sub = F2(function(a, b) {
    var r = new Float64Array(4);
    r[0] = a[0] - b[0];
    r[1] = a[1] - b[1];
    r[2] = a[2] - b[2];
    r[3] = a[3] - b[3];
    return r;
});

var _MJS_v4negate = function(a) {
    var r = new Float64Array(4);
    r[0] = -a[0];
    r[1] = -a[1];
    r[2] = -a[2];
    r[3] = -a[3];
    return r;
};

var _MJS_v4direction = F2(function(a, b) {
    var r = new Float64Array(4);
    r[0] = a[0] - b[0];
    r[1] = a[1] - b[1];
    r[2] = a[2] - b[2];
    r[3] = a[3] - b[3];
    var im = 1.0 / _MJS_v4lengthLocal(r);
    r[0] = r[0] * im;
    r[1] = r[1] * im;
    r[2] = r[2] * im;
    r[3] = r[3] * im;
    return r;
});

function _MJS_v4lengthLocal(a) {
    return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3]);
}
var _MJS_v4length = _MJS_v4lengthLocal;

var _MJS_v4lengthSquared = function(a) {
    return a[0] * a[0] + a[1] * a[1] + a[2] * a[2] + a[3] * a[3];
};

var _MJS_v4distance = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    var dz = a[2] - b[2];
    var dw = a[3] - b[3];
    return Math.sqrt(dx * dx + dy * dy + dz * dz + dw * dw);
});

var _MJS_v4distanceSquared = F2(function(a, b) {
    var dx = a[0] - b[0];
    var dy = a[1] - b[1];
    var dz = a[2] - b[2];
    var dw = a[3] - b[3];
    return dx * dx + dy * dy + dz * dz + dw * dw;
});

var _MJS_v4normalize = function(a) {
    var r = new Float64Array(4);
    var im = 1.0 / _MJS_v4lengthLocal(a);
    r[0] = a[0] * im;
    r[1] = a[1] * im;
    r[2] = a[2] * im;
    r[3] = a[3] * im;
    return r;
};

var _MJS_v4scale = F2(function(k, a) {
    var r = new Float64Array(4);
    r[0] = a[0] * k;
    r[1] = a[1] * k;
    r[2] = a[2] * k;
    r[3] = a[3] * k;
    return r;
});

var _MJS_v4dot = F2(function(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
});

// Matrix4

var _MJS_m4x4temp1Local = new Float64Array(16);
var _MJS_m4x4temp2Local = new Float64Array(16);

var _MJS_m4x4identity = new Float64Array([
    1.0, 0.0, 0.0, 0.0,
    0.0, 1.0, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
]);

var _MJS_m4x4fromRecord = function(r) {
    var m = new Float64Array(16);
    m[0] = r.f0;
    m[1] = r.f4;
    m[2] = r.f8;
    m[3] = r.gc;
    m[4] = r.f1;
    m[5] = r.f5;
    m[6] = r.f9;
    m[7] = r.gd;
    m[8] = r.f2;
    m[9] = r.f6;
    m[10] = r.ga;
    m[11] = r.ge;
    m[12] = r.f3;
    m[13] = r.f7;
    m[14] = r.gb;
    m[15] = r.gf;
    return m;
};

var _MJS_m4x4toRecord = function(m) {
    return {
        f0: m[0], f4: m[1], f8: m[2], gc: m[3],
        f1: m[4], f5: m[5], f9: m[6], gd: m[7],
        f2: m[8], f6: m[9], ga: m[10], ge: m[11],
        f3: m[12], f7: m[13], gb: m[14], gf: m[15]
    };
};

var _MJS_m4x4inverse = function(m) {
    var r = new Float64Array(16);

    r[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] +
        m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
    r[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] -
        m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
    r[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] +
        m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
    r[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] -
        m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
    r[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] -
        m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
    r[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] +
        m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
    r[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] -
        m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
    r[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] +
        m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
    r[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] +
        m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
    r[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] -
        m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
    r[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] +
        m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
    r[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] -
        m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
    r[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] -
        m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
    r[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] +
        m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
    r[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] -
        m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
    r[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] +
        m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];

    var det = m[0] * r[0] + m[1] * r[4] + m[2] * r[8] + m[3] * r[12];

    if (det === 0) {
        return $elm$core$Maybe$Nothing;
    }

    det = 1.0 / det;

    for (var i = 0; i < 16; i = i + 1) {
        r[i] = r[i] * det;
    }

    return $elm$core$Maybe$Just(r);
};

var _MJS_m4x4inverseOrthonormal = function(m) {
    var r = _MJS_m4x4transposeLocal(m);
    var t = [m[12], m[13], m[14]];
    r[3] = r[7] = r[11] = 0;
    r[12] = -_MJS_v3dotLocal([r[0], r[4], r[8]], t);
    r[13] = -_MJS_v3dotLocal([r[1], r[5], r[9]], t);
    r[14] = -_MJS_v3dotLocal([r[2], r[6], r[10]], t);
    return r;
};

function _MJS_m4x4makeFrustumLocal(left, right, bottom, top, znear, zfar) {
    var r = new Float64Array(16);

    r[0] = 2 * znear / (right - left);
    r[1] = 0;
    r[2] = 0;
    r[3] = 0;
    r[4] = 0;
    r[5] = 2 * znear / (top - bottom);
    r[6] = 0;
    r[7] = 0;
    r[8] = (right + left) / (right - left);
    r[9] = (top + bottom) / (top - bottom);
    r[10] = -(zfar + znear) / (zfar - znear);
    r[11] = -1;
    r[12] = 0;
    r[13] = 0;
    r[14] = -2 * zfar * znear / (zfar - znear);
    r[15] = 0;

    return r;
}
var _MJS_m4x4makeFrustum = F6(_MJS_m4x4makeFrustumLocal);

var _MJS_m4x4makePerspective = F4(function(fovy, aspect, znear, zfar) {
    var ymax = znear * Math.tan(fovy * Math.PI / 360.0);
    var ymin = -ymax;
    var xmin = ymin * aspect;
    var xmax = ymax * aspect;

    return _MJS_m4x4makeFrustumLocal(xmin, xmax, ymin, ymax, znear, zfar);
});

function _MJS_m4x4makeOrthoLocal(left, right, bottom, top, znear, zfar) {
    var r = new Float64Array(16);

    r[0] = 2 / (right - left);
    r[1] = 0;
    r[2] = 0;
    r[3] = 0;
    r[4] = 0;
    r[5] = 2 / (top - bottom);
    r[6] = 0;
    r[7] = 0;
    r[8] = 0;
    r[9] = 0;
    r[10] = -2 / (zfar - znear);
    r[11] = 0;
    r[12] = -(right + left) / (right - left);
    r[13] = -(top + bottom) / (top - bottom);
    r[14] = -(zfar + znear) / (zfar - znear);
    r[15] = 1;

    return r;
}
var _MJS_m4x4makeOrtho = F6(_MJS_m4x4makeOrthoLocal);

var _MJS_m4x4makeOrtho2D = F4(function(left, right, bottom, top) {
    return _MJS_m4x4makeOrthoLocal(left, right, bottom, top, -1, 1);
});

function _MJS_m4x4mulLocal(a, b) {
    var r = new Float64Array(16);
    var a11 = a[0];
    var a21 = a[1];
    var a31 = a[2];
    var a41 = a[3];
    var a12 = a[4];
    var a22 = a[5];
    var a32 = a[6];
    var a42 = a[7];
    var a13 = a[8];
    var a23 = a[9];
    var a33 = a[10];
    var a43 = a[11];
    var a14 = a[12];
    var a24 = a[13];
    var a34 = a[14];
    var a44 = a[15];
    var b11 = b[0];
    var b21 = b[1];
    var b31 = b[2];
    var b41 = b[3];
    var b12 = b[4];
    var b22 = b[5];
    var b32 = b[6];
    var b42 = b[7];
    var b13 = b[8];
    var b23 = b[9];
    var b33 = b[10];
    var b43 = b[11];
    var b14 = b[12];
    var b24 = b[13];
    var b34 = b[14];
    var b44 = b[15];

    r[0] = a11 * b11 + a12 * b21 + a13 * b31 + a14 * b41;
    r[1] = a21 * b11 + a22 * b21 + a23 * b31 + a24 * b41;
    r[2] = a31 * b11 + a32 * b21 + a33 * b31 + a34 * b41;
    r[3] = a41 * b11 + a42 * b21 + a43 * b31 + a44 * b41;
    r[4] = a11 * b12 + a12 * b22 + a13 * b32 + a14 * b42;
    r[5] = a21 * b12 + a22 * b22 + a23 * b32 + a24 * b42;
    r[6] = a31 * b12 + a32 * b22 + a33 * b32 + a34 * b42;
    r[7] = a41 * b12 + a42 * b22 + a43 * b32 + a44 * b42;
    r[8] = a11 * b13 + a12 * b23 + a13 * b33 + a14 * b43;
    r[9] = a21 * b13 + a22 * b23 + a23 * b33 + a24 * b43;
    r[10] = a31 * b13 + a32 * b23 + a33 * b33 + a34 * b43;
    r[11] = a41 * b13 + a42 * b23 + a43 * b33 + a44 * b43;
    r[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14 * b44;
    r[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24 * b44;
    r[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34 * b44;
    r[15] = a41 * b14 + a42 * b24 + a43 * b34 + a44 * b44;

    return r;
}
var _MJS_m4x4mul = F2(_MJS_m4x4mulLocal);

var _MJS_m4x4mulAffine = F2(function(a, b) {
    var r = new Float64Array(16);
    var a11 = a[0];
    var a21 = a[1];
    var a31 = a[2];
    var a12 = a[4];
    var a22 = a[5];
    var a32 = a[6];
    var a13 = a[8];
    var a23 = a[9];
    var a33 = a[10];
    var a14 = a[12];
    var a24 = a[13];
    var a34 = a[14];

    var b11 = b[0];
    var b21 = b[1];
    var b31 = b[2];
    var b12 = b[4];
    var b22 = b[5];
    var b32 = b[6];
    var b13 = b[8];
    var b23 = b[9];
    var b33 = b[10];
    var b14 = b[12];
    var b24 = b[13];
    var b34 = b[14];

    r[0] = a11 * b11 + a12 * b21 + a13 * b31;
    r[1] = a21 * b11 + a22 * b21 + a23 * b31;
    r[2] = a31 * b11 + a32 * b21 + a33 * b31;
    r[3] = 0;
    r[4] = a11 * b12 + a12 * b22 + a13 * b32;
    r[5] = a21 * b12 + a22 * b22 + a23 * b32;
    r[6] = a31 * b12 + a32 * b22 + a33 * b32;
    r[7] = 0;
    r[8] = a11 * b13 + a12 * b23 + a13 * b33;
    r[9] = a21 * b13 + a22 * b23 + a23 * b33;
    r[10] = a31 * b13 + a32 * b23 + a33 * b33;
    r[11] = 0;
    r[12] = a11 * b14 + a12 * b24 + a13 * b34 + a14;
    r[13] = a21 * b14 + a22 * b24 + a23 * b34 + a24;
    r[14] = a31 * b14 + a32 * b24 + a33 * b34 + a34;
    r[15] = 1;

    return r;
});

var _MJS_m4x4makeRotate = F2(function(angle, axis) {
    var r = new Float64Array(16);
    axis = _MJS_v3normalizeLocal(axis, _MJS_v3temp1Local);
    var x = axis[0];
    var y = axis[1];
    var z = axis[2];
    var c = Math.cos(angle);
    var c1 = 1 - c;
    var s = Math.sin(angle);

    r[0] = x * x * c1 + c;
    r[1] = y * x * c1 + z * s;
    r[2] = z * x * c1 - y * s;
    r[3] = 0;
    r[4] = x * y * c1 - z * s;
    r[5] = y * y * c1 + c;
    r[6] = y * z * c1 + x * s;
    r[7] = 0;
    r[8] = x * z * c1 + y * s;
    r[9] = y * z * c1 - x * s;
    r[10] = z * z * c1 + c;
    r[11] = 0;
    r[12] = 0;
    r[13] = 0;
    r[14] = 0;
    r[15] = 1;

    return r;
});

var _MJS_m4x4rotate = F3(function(angle, axis, m) {
    var r = new Float64Array(16);
    var im = 1.0 / _MJS_v3lengthLocal(axis);
    var x = axis[0] * im;
    var y = axis[1] * im;
    var z = axis[2] * im;
    var c = Math.cos(angle);
    var c1 = 1 - c;
    var s = Math.sin(angle);
    var xs = x * s;
    var ys = y * s;
    var zs = z * s;
    var xyc1 = x * y * c1;
    var xzc1 = x * z * c1;
    var yzc1 = y * z * c1;
    var t11 = x * x * c1 + c;
    var t21 = xyc1 + zs;
    var t31 = xzc1 - ys;
    var t12 = xyc1 - zs;
    var t22 = y * y * c1 + c;
    var t32 = yzc1 + xs;
    var t13 = xzc1 + ys;
    var t23 = yzc1 - xs;
    var t33 = z * z * c1 + c;
    var m11 = m[0], m21 = m[1], m31 = m[2], m41 = m[3];
    var m12 = m[4], m22 = m[5], m32 = m[6], m42 = m[7];
    var m13 = m[8], m23 = m[9], m33 = m[10], m43 = m[11];
    var m14 = m[12], m24 = m[13], m34 = m[14], m44 = m[15];

    r[0] = m11 * t11 + m12 * t21 + m13 * t31;
    r[1] = m21 * t11 + m22 * t21 + m23 * t31;
    r[2] = m31 * t11 + m32 * t21 + m33 * t31;
    r[3] = m41 * t11 + m42 * t21 + m43 * t31;
    r[4] = m11 * t12 + m12 * t22 + m13 * t32;
    r[5] = m21 * t12 + m22 * t22 + m23 * t32;
    r[6] = m31 * t12 + m32 * t22 + m33 * t32;
    r[7] = m41 * t12 + m42 * t22 + m43 * t32;
    r[8] = m11 * t13 + m12 * t23 + m13 * t33;
    r[9] = m21 * t13 + m22 * t23 + m23 * t33;
    r[10] = m31 * t13 + m32 * t23 + m33 * t33;
    r[11] = m41 * t13 + m42 * t23 + m43 * t33;
    r[12] = m14,
    r[13] = m24;
    r[14] = m34;
    r[15] = m44;

    return r;
});

function _MJS_m4x4makeScale3Local(x, y, z) {
    var r = new Float64Array(16);

    r[0] = x;
    r[1] = 0;
    r[2] = 0;
    r[3] = 0;
    r[4] = 0;
    r[5] = y;
    r[6] = 0;
    r[7] = 0;
    r[8] = 0;
    r[9] = 0;
    r[10] = z;
    r[11] = 0;
    r[12] = 0;
    r[13] = 0;
    r[14] = 0;
    r[15] = 1;

    return r;
}
var _MJS_m4x4makeScale3 = F3(_MJS_m4x4makeScale3Local);

var _MJS_m4x4makeScale = function(v) {
    return _MJS_m4x4makeScale3Local(v[0], v[1], v[2]);
};

var _MJS_m4x4scale3 = F4(function(x, y, z, m) {
    var r = new Float64Array(16);

    r[0] = m[0] * x;
    r[1] = m[1] * x;
    r[2] = m[2] * x;
    r[3] = m[3] * x;
    r[4] = m[4] * y;
    r[5] = m[5] * y;
    r[6] = m[6] * y;
    r[7] = m[7] * y;
    r[8] = m[8] * z;
    r[9] = m[9] * z;
    r[10] = m[10] * z;
    r[11] = m[11] * z;
    r[12] = m[12];
    r[13] = m[13];
    r[14] = m[14];
    r[15] = m[15];

    return r;
});

var _MJS_m4x4scale = F2(function(v, m) {
    var r = new Float64Array(16);
    var x = v[0];
    var y = v[1];
    var z = v[2];

    r[0] = m[0] * x;
    r[1] = m[1] * x;
    r[2] = m[2] * x;
    r[3] = m[3] * x;
    r[4] = m[4] * y;
    r[5] = m[5] * y;
    r[6] = m[6] * y;
    r[7] = m[7] * y;
    r[8] = m[8] * z;
    r[9] = m[9] * z;
    r[10] = m[10] * z;
    r[11] = m[11] * z;
    r[12] = m[12];
    r[13] = m[13];
    r[14] = m[14];
    r[15] = m[15];

    return r;
});

function _MJS_m4x4makeTranslate3Local(x, y, z) {
    var r = new Float64Array(16);

    r[0] = 1;
    r[1] = 0;
    r[2] = 0;
    r[3] = 0;
    r[4] = 0;
    r[5] = 1;
    r[6] = 0;
    r[7] = 0;
    r[8] = 0;
    r[9] = 0;
    r[10] = 1;
    r[11] = 0;
    r[12] = x;
    r[13] = y;
    r[14] = z;
    r[15] = 1;

    return r;
}
var _MJS_m4x4makeTranslate3 = F3(_MJS_m4x4makeTranslate3Local);

var _MJS_m4x4makeTranslate = function(v) {
    return _MJS_m4x4makeTranslate3Local(v[0], v[1], v[2]);
};

var _MJS_m4x4translate3 = F4(function(x, y, z, m) {
    var r = new Float64Array(16);
    var m11 = m[0];
    var m21 = m[1];
    var m31 = m[2];
    var m41 = m[3];
    var m12 = m[4];
    var m22 = m[5];
    var m32 = m[6];
    var m42 = m[7];
    var m13 = m[8];
    var m23 = m[9];
    var m33 = m[10];
    var m43 = m[11];

    r[0] = m11;
    r[1] = m21;
    r[2] = m31;
    r[3] = m41;
    r[4] = m12;
    r[5] = m22;
    r[6] = m32;
    r[7] = m42;
    r[8] = m13;
    r[9] = m23;
    r[10] = m33;
    r[11] = m43;
    r[12] = m11 * x + m12 * y + m13 * z + m[12];
    r[13] = m21 * x + m22 * y + m23 * z + m[13];
    r[14] = m31 * x + m32 * y + m33 * z + m[14];
    r[15] = m41 * x + m42 * y + m43 * z + m[15];

    return r;
});

var _MJS_m4x4translate = F2(function(v, m) {
    var r = new Float64Array(16);
    var x = v[0];
    var y = v[1];
    var z = v[2];
    var m11 = m[0];
    var m21 = m[1];
    var m31 = m[2];
    var m41 = m[3];
    var m12 = m[4];
    var m22 = m[5];
    var m32 = m[6];
    var m42 = m[7];
    var m13 = m[8];
    var m23 = m[9];
    var m33 = m[10];
    var m43 = m[11];

    r[0] = m11;
    r[1] = m21;
    r[2] = m31;
    r[3] = m41;
    r[4] = m12;
    r[5] = m22;
    r[6] = m32;
    r[7] = m42;
    r[8] = m13;
    r[9] = m23;
    r[10] = m33;
    r[11] = m43;
    r[12] = m11 * x + m12 * y + m13 * z + m[12];
    r[13] = m21 * x + m22 * y + m23 * z + m[13];
    r[14] = m31 * x + m32 * y + m33 * z + m[14];
    r[15] = m41 * x + m42 * y + m43 * z + m[15];

    return r;
});

var _MJS_m4x4makeLookAt = F3(function(eye, center, up) {
    var z = _MJS_v3directionLocal(eye, center, _MJS_v3temp1Local);
    var x = _MJS_v3normalizeLocal(_MJS_v3crossLocal(up, z, _MJS_v3temp2Local), _MJS_v3temp2Local);
    var y = _MJS_v3normalizeLocal(_MJS_v3crossLocal(z, x, _MJS_v3temp3Local), _MJS_v3temp3Local);
    var tm1 = _MJS_m4x4temp1Local;
    var tm2 = _MJS_m4x4temp2Local;

    tm1[0] = x[0];
    tm1[1] = y[0];
    tm1[2] = z[0];
    tm1[3] = 0;
    tm1[4] = x[1];
    tm1[5] = y[1];
    tm1[6] = z[1];
    tm1[7] = 0;
    tm1[8] = x[2];
    tm1[9] = y[2];
    tm1[10] = z[2];
    tm1[11] = 0;
    tm1[12] = 0;
    tm1[13] = 0;
    tm1[14] = 0;
    tm1[15] = 1;

    tm2[0] = 1; tm2[1] = 0; tm2[2] = 0; tm2[3] = 0;
    tm2[4] = 0; tm2[5] = 1; tm2[6] = 0; tm2[7] = 0;
    tm2[8] = 0; tm2[9] = 0; tm2[10] = 1; tm2[11] = 0;
    tm2[12] = -eye[0]; tm2[13] = -eye[1]; tm2[14] = -eye[2]; tm2[15] = 1;

    return _MJS_m4x4mulLocal(tm1, tm2);
});


function _MJS_m4x4transposeLocal(m) {
    var r = new Float64Array(16);

    r[0] = m[0]; r[1] = m[4]; r[2] = m[8]; r[3] = m[12];
    r[4] = m[1]; r[5] = m[5]; r[6] = m[9]; r[7] = m[13];
    r[8] = m[2]; r[9] = m[6]; r[10] = m[10]; r[11] = m[14];
    r[12] = m[3]; r[13] = m[7]; r[14] = m[11]; r[15] = m[15];

    return r;
}
var _MJS_m4x4transpose = _MJS_m4x4transposeLocal;

var _MJS_m4x4makeBasis = F3(function(vx, vy, vz) {
    var r = new Float64Array(16);

    r[0] = vx[0];
    r[1] = vx[1];
    r[2] = vx[2];
    r[3] = 0;
    r[4] = vy[0];
    r[5] = vy[1];
    r[6] = vy[2];
    r[7] = 0;
    r[8] = vz[0];
    r[9] = vz[1];
    r[10] = vz[2];
    r[11] = 0;
    r[12] = 0;
    r[13] = 0;
    r[14] = 0;
    r[15] = 1;

    return r;
});


// eslint-disable-next-line no-unused-vars
var _Texture_load = F6(function (magnify, mininify, horizontalWrap, verticalWrap, flipY, url) {
  var isMipmap = mininify !== 9728 && mininify !== 9729;
  return _Scheduler_binding(function (callback) {
    var img = new Image();
    function createTexture(gl) {
      var texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magnify);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mininify);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, horizontalWrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, verticalWrap);
      if (isMipmap) {
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
      return texture;
    }
    img.onload = function () {
      var width = img.width;
      var height = img.height;
      var widthPowerOfTwo = (width & (width - 1)) === 0;
      var heightPowerOfTwo = (height & (height - 1)) === 0;
      var isSizeValid = (widthPowerOfTwo && heightPowerOfTwo) || (
        !isMipmap
        && horizontalWrap === 33071 // clamp to edge
        && verticalWrap === 33071
      );
      if (isSizeValid) {
        callback(_Scheduler_succeed({
          $: 0,
          hp: createTexture,
          a: width,
          b: height
        }));
      } else {
        callback(_Scheduler_fail(A2(
          $elm_explorations$webgl$WebGL$Texture$SizeError,
          width,
          height
        )));
      }
    };
    img.onerror = function () {
      callback(_Scheduler_fail($elm_explorations$webgl$WebGL$Texture$LoadError));
    };
    if (url.slice(0, 5) !== 'data:') {
      img.crossOrigin = 'Anonymous';
    }
    img.src = url;
  });
});

// eslint-disable-next-line no-unused-vars
var _Texture_size = function (texture) {
  return _Utils_Tuple2(texture.a, texture.b);
};


var _WebGL_guid = 0;

function _WebGL_listEach(fn, list) {
  for (; list.b; list = list.b) {
    fn(list.a);
  }
}

function _WebGL_listLength(list) {
  var length = 0;
  for (; list.b; list = list.b) {
    length++;
  }
  return length;
}

var _WebGL_rAF = typeof requestAnimationFrame !== 'undefined' ?
  requestAnimationFrame :
  function (cb) { setTimeout(cb, 1000 / 60); };

// eslint-disable-next-line no-unused-vars
var _WebGL_entity = F5(function (settings, vert, frag, mesh, uniforms) {
  return {
    $: 0,
    a: settings,
    b: vert,
    c: frag,
    d: mesh,
    e: uniforms
  };
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableBlend = F2(function (cache, setting) {
  var blend = cache.blend;
  blend.toggle = cache.toggle;

  if (!blend.enabled) {
    cache.gl.enable(cache.gl.BLEND);
    blend.enabled = true;
  }

  // a   b   c   d   e   f   g h i j
  // eq1 f11 f12 eq2 f21 f22 r g b a
  if (blend.a !== setting.a || blend.d !== setting.d) {
    cache.gl.blendEquationSeparate(setting.a, setting.d);
    blend.a = setting.a;
    blend.d = setting.d;
  }
  if (blend.b !== setting.b || blend.c !== setting.c || blend.e !== setting.e || blend.f !== setting.f) {
    cache.gl.blendFuncSeparate(setting.b, setting.c, setting.e, setting.f);
    blend.b = setting.b;
    blend.c = setting.c;
    blend.e = setting.e;
    blend.f = setting.f;
  }
  if (blend.g !== setting.g || blend.h !== setting.h || blend.i !== setting.i || blend.j !== setting.j) {
    cache.gl.blendColor(setting.g, setting.h, setting.i, setting.j);
    blend.g = setting.g;
    blend.h = setting.h;
    blend.i = setting.i;
    blend.j = setting.j;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableDepthTest = F2(function (cache, setting) {
  var depthTest = cache.depthTest;
  depthTest.toggle = cache.toggle;

  if (!depthTest.enabled) {
    cache.gl.enable(cache.gl.DEPTH_TEST);
    depthTest.enabled = true;
  }

  // a    b    c    d
  // func mask near far
  if (depthTest.a !== setting.a) {
    cache.gl.depthFunc(setting.a);
    depthTest.a = setting.a;
  }
  if (depthTest.b !== setting.b) {
    cache.gl.depthMask(setting.b);
    depthTest.b = setting.b;
  }
  if (depthTest.c !== setting.c || depthTest.d !== setting.d) {
    cache.gl.depthRange(setting.c, setting.d);
    depthTest.c = setting.c;
    depthTest.d = setting.d;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableStencilTest = F2(function (cache, setting) {
  var stencilTest = cache.stencilTest;
  stencilTest.toggle = cache.toggle;

  if (!stencilTest.enabled) {
    cache.gl.enable(cache.gl.STENCIL_TEST);
    stencilTest.enabled = true;
  }

  // a   b    c         d     e     f      g      h     i     j      k
  // ref mask writeMask test1 fail1 zfail1 zpass1 test2 fail2 zfail2 zpass2
  if (stencilTest.d !== setting.d || stencilTest.a !== setting.a || stencilTest.b !== setting.b) {
    cache.gl.stencilFuncSeparate(cache.gl.FRONT, setting.d, setting.a, setting.b);
    stencilTest.d = setting.d;
    // a and b are set in the cache.gl.BACK diffing because they should be the same
  }
  if (stencilTest.e !== setting.e || stencilTest.f !== setting.f || stencilTest.g !== setting.g) {
    cache.gl.stencilOpSeparate(cache.gl.FRONT, setting.e, setting.f, setting.g);
    stencilTest.e = setting.e;
    stencilTest.f = setting.f;
    stencilTest.g = setting.g;
  }
  if (stencilTest.c !== setting.c) {
    cache.gl.stencilMask(setting.c);
    stencilTest.c = setting.c;
  }
  if (stencilTest.h !== setting.h || stencilTest.a !== setting.a || stencilTest.b !== setting.b) {
    cache.gl.stencilFuncSeparate(cache.gl.BACK, setting.h, setting.a, setting.b);
    stencilTest.h = setting.h;
    stencilTest.a = setting.a;
    stencilTest.b = setting.b;
  }
  if (stencilTest.i !== setting.i || stencilTest.j !== setting.j || stencilTest.k !== setting.k) {
    cache.gl.stencilOpSeparate(cache.gl.BACK, setting.i, setting.j, setting.k);
    stencilTest.i = setting.i;
    stencilTest.j = setting.j;
    stencilTest.k = setting.k;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableScissor = F2(function (cache, setting) {
  var scissor = cache.scissor;
  scissor.toggle = cache.toggle;

  if (!scissor.enabled) {
    cache.gl.enable(cache.gl.SCISSOR_TEST);
    scissor.enabled = true;
  }

  if (scissor.a !== setting.a || scissor.b !== setting.b || scissor.c !== setting.c || scissor.d !== setting.d) {
    cache.gl.scissor(setting.a, setting.b, setting.c, setting.d);
    scissor.a = setting.a;
    scissor.b = setting.b;
    scissor.c = setting.c;
    scissor.d = setting.d;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableColorMask = F2(function (cache, setting) {
  var colorMask = cache.colorMask;
  colorMask.toggle = cache.toggle;
  colorMask.enabled = true;

  if (colorMask.a !== setting.a || colorMask.b !== setting.b || colorMask.c !== setting.c || colorMask.d !== setting.d) {
    cache.gl.colorMask(setting.a, setting.b, setting.c, setting.d);
    colorMask.a = setting.a;
    colorMask.b = setting.b;
    colorMask.c = setting.c;
    colorMask.d = setting.d;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableCullFace = F2(function (cache, setting) {
  var cullFace = cache.cullFace;
  cullFace.toggle = cache.toggle;

  if (!cullFace.enabled) {
    cache.gl.enable(cache.gl.CULL_FACE);
    cullFace.enabled = true;
  }

  if (cullFace.a !== setting.a) {
    cache.gl.cullFace(setting.a);
    cullFace.a = setting.a;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enablePolygonOffset = F2(function (cache, setting) {
  var polygonOffset = cache.polygonOffset;
  polygonOffset.toggle = cache.toggle;

  if (!polygonOffset.enabled) {
    cache.gl.enable(cache.gl.POLYGON_OFFSET_FILL);
    polygonOffset.enabled = true;
  }

  if (polygonOffset.a !== setting.a || polygonOffset.b !== setting.b) {
    cache.gl.polygonOffset(setting.a, setting.b);
    polygonOffset.a = setting.a;
    polygonOffset.b = setting.b;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableSampleCoverage = F2(function (cache, setting) {
  var sampleCoverage = cache.sampleCoverage;
  sampleCoverage.toggle = cache.toggle;

  if (!sampleCoverage.enabled) {
    cache.gl.enable(cache.gl.SAMPLE_COVERAGE);
    sampleCoverage.enabled = true;
  }

  if (sampleCoverage.a !== setting.a || sampleCoverage.b !== setting.b) {
    cache.gl.sampleCoverage(setting.a, setting.b);
    sampleCoverage.a = setting.a;
    sampleCoverage.b = setting.b;
  }
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableSampleAlphaToCoverage = function (cache) {
  var sampleAlphaToCoverage = cache.sampleAlphaToCoverage;
  sampleAlphaToCoverage.toggle = cache.toggle;

  if (!sampleAlphaToCoverage.enabled) {
    cache.gl.enable(cache.gl.SAMPLE_ALPHA_TO_COVERAGE);
    sampleAlphaToCoverage.enabled = true;
  }
};

var _WebGL_disableBlend = function (cache) {
  if (cache.blend.enabled) {
    cache.gl.disable(cache.gl.BLEND);
    cache.blend.enabled = false;
  }
};

var _WebGL_disableDepthTest = function (cache) {
  if (cache.depthTest.enabled) {
    cache.gl.disable(cache.gl.DEPTH_TEST);
    cache.depthTest.enabled = false;
  }
};

var _WebGL_disableStencilTest = function (cache) {
  if (cache.stencilTest.enabled) {
    cache.gl.disable(cache.gl.STENCIL_TEST);
    cache.stencilTest.enabled = false;
  }
};

var _WebGL_disableScissor = function (cache) {
  if (cache.scissor.enabled) {
    cache.gl.disable(cache.gl.SCISSOR_TEST);
    cache.scissor.enabled = false;
  }
};

var _WebGL_disableColorMask = function (cache) {
  var colorMask = cache.colorMask;
  if (!colorMask.a || !colorMask.b || !colorMask.c || !colorMask.d) {
    cache.gl.colorMask(true, true, true, true);
    colorMask.a = true;
    colorMask.b = true;
    colorMask.c = true;
    colorMask.d = true;
  }
};

var _WebGL_disableCullFace = function (cache) {
  cache.gl.disable(cache.gl.CULL_FACE);
};

var _WebGL_disablePolygonOffset = function (cache) {
  cache.gl.disable(cache.gl.POLYGON_OFFSET_FILL);
};

var _WebGL_disableSampleCoverage = function (cache) {
  cache.gl.disable(cache.gl.SAMPLE_COVERAGE);
};

var _WebGL_disableSampleAlphaToCoverage = function (cache) {
  cache.gl.disable(cache.gl.SAMPLE_ALPHA_TO_COVERAGE);
};

var _WebGL_settings = ['blend', 'depthTest', 'stencilTest', 'scissor', 'colorMask', 'cullFace', 'polygonOffset', 'sampleCoverage', 'sampleAlphaToCoverage'];
var _WebGL_disableFunctions = [_WebGL_disableBlend, _WebGL_disableDepthTest, _WebGL_disableStencilTest, _WebGL_disableScissor, _WebGL_disableColorMask, _WebGL_disableCullFace, _WebGL_disablePolygonOffset, _WebGL_disableSampleCoverage, _WebGL_disableSampleAlphaToCoverage];

function _WebGL_doCompile(gl, src, type) {
  var shader = gl.createShader(type);
  // Enable OES_standard_derivatives extension
  gl.shaderSource(shader, '#extension GL_OES_standard_derivatives : enable\n' + src);
  gl.compileShader(shader);
  return shader;
}

function _WebGL_doLink(gl, vshader, fshader) {
  var program = gl.createProgram();

  gl.attachShader(program, vshader);
  gl.attachShader(program, fshader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw ('Link failed: ' + gl.getProgramInfoLog(program) +
      '\nvs info-log: ' + gl.getShaderInfoLog(vshader) +
      '\nfs info-log: ' + gl.getShaderInfoLog(fshader));
  }

  return program;
}

function _WebGL_getAttributeInfo(gl, type) {
  switch (type) {
    case gl.FLOAT:
      return { size: 1, arraySize: 1, type: Float32Array, baseType: gl.FLOAT };
    case gl.FLOAT_VEC2:
      return { size: 2, arraySize: 1, type: Float32Array, baseType: gl.FLOAT };
    case gl.FLOAT_VEC3:
      return { size: 3, arraySize: 1, type: Float32Array, baseType: gl.FLOAT };
    case gl.FLOAT_VEC4:
      return { size: 4, arraySize: 1, type: Float32Array, baseType: gl.FLOAT };
    case gl.FLOAT_MAT4:
      return { size: 4, arraySize: 4, type: Float32Array, baseType: gl.FLOAT };
    case gl.INT:
      return { size: 1, arraySize: 1, type: Int32Array, baseType: gl.INT };
  }
}

/**
 *  Form the buffer for a given attribute.
 *
 *  @param {WebGLRenderingContext} gl context
 *  @param {WebGLActiveInfo} attribute the attribute to bind to.
 *         We use its name to grab the record by name and also to know
 *         how many elements we need to grab.
 *  @param {Mesh} mesh The mesh coming in from Elm.
 *  @param {Object} attributes The mapping between the attribute names and Elm fields
 *  @return {WebGLBuffer}
 */
function _WebGL_doBindAttribute(gl, attribute, mesh, attributes) {
  // The length of the number of vertices that
  // complete one 'thing' based on the drawing mode.
  // ie, 2 for Lines, 3 for Triangles, etc.
  var elemSize = mesh.a.fG;

  var idxKeys = [];
  for (var i = 0; i < elemSize; i++) {
    idxKeys.push(String.fromCharCode(97 + i));
  }

  function dataFill(data, cnt, fillOffset, elem, key) {
    var i;
    if (elemSize === 1) {
      for (i = 0; i < cnt; i++) {
        data[fillOffset++] = cnt === 1 ? elem[key] : elem[key][i];
      }
    } else {
      idxKeys.forEach(function (idx) {
        for (i = 0; i < cnt; i++) {
          data[fillOffset++] = cnt === 1 ? elem[idx][key] : elem[idx][key][i];
        }
      });
    }
  }

  var attributeInfo = _WebGL_getAttributeInfo(gl, attribute.type);

  if (attributeInfo === undefined) {
    throw new Error('No info available for: ' + attribute.type);
  }

  var dataIdx = 0;
  var dataOffset = attributeInfo.size * attributeInfo.arraySize * elemSize;
  var array = new attributeInfo.type(_WebGL_listLength(mesh.b) * dataOffset);

  _WebGL_listEach(function (elem) {
    dataFill(array, attributeInfo.size * attributeInfo.arraySize, dataIdx, elem, attributes[attribute.name] || attribute.name);
    dataIdx += dataOffset;
  }, mesh.b);

  var buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
  return buffer;
}

/**
 *  This sets up the binding caching buffers.
 *
 *  We don't actually bind any buffers now except for the indices buffer.
 *  The problem with filling the buffers here is that it is possible to
 *  have a buffer shared between two webgl shaders;
 *  which could have different active attributes. If we bind it here against
 *  a particular program, we might not bind them all. That final bind is now
 *  done right before drawing.
 *
 *  @param {WebGLRenderingContext} gl context
 *  @param {Mesh} mesh a mesh object from Elm
 *  @return {Object} buffer - an object with the following properties
 *  @return {Number} buffer.numIndices
 *  @return {WebGLBuffer|null} buffer.indexBuffer - optional index buffer
 *  @return {Object} buffer.buffers - will be used to buffer attributes
 */
function _WebGL_doBindSetup(gl, mesh) {
  if (mesh.a.fS > 0) {
    var indexBuffer = gl.createBuffer();
    var indices = _WebGL_makeIndexedBuffer(mesh.c, mesh.a.fS);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return {
      numIndices: indices.length,
      indexBuffer: indexBuffer,
      buffers: {}
    };
  } else {
    return {
      numIndices: mesh.a.fG * _WebGL_listLength(mesh.b),
      indexBuffer: null,
      buffers: {}
    };
  }
}

/**
 *  Create an indices array and fill it from indices
 *  based on the size of the index
 *
 *  @param {List} indicesList the list of indices
 *  @param {Number} indexSize the size of the index
 *  @return {Uint32Array} indices
 */
function _WebGL_makeIndexedBuffer(indicesList, indexSize) {
  var indices = new Uint32Array(_WebGL_listLength(indicesList) * indexSize);
  var fillOffset = 0;
  var i;
  _WebGL_listEach(function (elem) {
    if (indexSize === 1) {
      indices[fillOffset++] = elem;
    } else {
      for (i = 0; i < indexSize; i++) {
        indices[fillOffset++] = elem[String.fromCharCode(97 + i)];
      }
    }
  }, indicesList);
  return indices;
}

function _WebGL_getProgID(vertID, fragID) {
  return vertID + '#' + fragID;
}

var _WebGL_drawGL = F2(function (model, domNode) {
  var cache = model.f;
  var gl = cache.gl;

  if (!gl) {
    return domNode;
  }

  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);

  if (!cache.depthTest.b) {
    gl.depthMask(true);
    cache.depthTest.b = true;
  }
  if (cache.stencilTest.c !== cache.STENCIL_WRITEMASK) {
    gl.stencilMask(cache.STENCIL_WRITEMASK);
    cache.stencilTest.c = cache.STENCIL_WRITEMASK;
  }
  _WebGL_disableScissor(cache);
  _WebGL_disableColorMask(cache);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);

  function drawEntity(entity) {
    if (!entity.d.b.b) {
      return; // Empty list
    }

    var progid;
    var program;
    var i;

    if (entity.b.id && entity.c.id) {
      progid = _WebGL_getProgID(entity.b.id, entity.c.id);
      program = cache.programs[progid];
    }

    if (!program) {

      var vshader;
      if (entity.b.id) {
        vshader = cache.shaders[entity.b.id];
      } else {
        entity.b.id = _WebGL_guid++;
      }

      if (!vshader) {
        vshader = _WebGL_doCompile(gl, entity.b.src, gl.VERTEX_SHADER);
        cache.shaders[entity.b.id] = vshader;
      }

      var fshader;
      if (entity.c.id) {
        fshader = cache.shaders[entity.c.id];
      } else {
        entity.c.id = _WebGL_guid++;
      }

      if (!fshader) {
        fshader = _WebGL_doCompile(gl, entity.c.src, gl.FRAGMENT_SHADER);
        cache.shaders[entity.c.id] = fshader;
      }

      var glProgram = _WebGL_doLink(gl, vshader, fshader);

      program = {
        glProgram: glProgram,
        attributes: Object.assign({}, entity.b.attributes, entity.c.attributes),
        currentUniforms: {},
        activeAttributes: [],
        activeAttributeLocations: []
      };

      program.uniformSetters = _WebGL_createUniformSetters(
        gl,
        model,
        program,
        Object.assign({}, entity.b.uniforms, entity.c.uniforms)
      );

      var numActiveAttributes = gl.getProgramParameter(glProgram, gl.ACTIVE_ATTRIBUTES);
      for (i = 0; i < numActiveAttributes; i++) {
        var attribute = gl.getActiveAttrib(glProgram, i);
        var attribLocation = gl.getAttribLocation(glProgram, attribute.name);
        program.activeAttributes.push(attribute);
        program.activeAttributeLocations.push(attribLocation);
      }

      progid = _WebGL_getProgID(entity.b.id, entity.c.id);
      cache.programs[progid] = program;
    }

    if (cache.lastProgId !== progid) {
      gl.useProgram(program.glProgram);
      cache.lastProgId = progid;
    }

    _WebGL_setUniforms(program.uniformSetters, entity.e);

    var buffer = cache.buffers.get(entity.d);

    if (!buffer) {
      buffer = _WebGL_doBindSetup(gl, entity.d);
      cache.buffers.set(entity.d, buffer);
    }

    for (i = 0; i < program.activeAttributes.length; i++) {
      attribute = program.activeAttributes[i];
      attribLocation = program.activeAttributeLocations[i];

      if (buffer.buffers[attribute.name] === undefined) {
        buffer.buffers[attribute.name] = _WebGL_doBindAttribute(gl, attribute, entity.d, program.attributes);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer.buffers[attribute.name]);

      var attributeInfo = _WebGL_getAttributeInfo(gl, attribute.type);
      if (attributeInfo.arraySize === 1) {
        gl.enableVertexAttribArray(attribLocation);
        gl.vertexAttribPointer(attribLocation, attributeInfo.size, attributeInfo.baseType, false, 0, 0);
      } else {
        // Point to four vec4 in case of mat4
        var offset = attributeInfo.size * 4; // float32 takes 4 bytes
        var stride = offset * attributeInfo.arraySize;
        for (var m = 0; m < attributeInfo.arraySize; m++) {
          gl.enableVertexAttribArray(attribLocation + m);
          gl.vertexAttribPointer(attribLocation + m, attributeInfo.size, attributeInfo.baseType, false, stride, offset * m);
        }
      }
    }

    // Apply all the new settings
    cache.toggle = !cache.toggle;
    _WebGL_listEach($elm_explorations$webgl$WebGL$Internal$enableSetting(cache), entity.a);
    // Disable the settings that were applied in the previous draw call
    for (i = 0; i < _WebGL_settings.length; i++) {
      var setting = cache[_WebGL_settings[i]];
      if (setting.toggle !== cache.toggle && setting.enabled) {
        _WebGL_disableFunctions[i](cache);
        setting.enabled = false;
        setting.toggle = cache.toggle;
      }
    }

    if (buffer.indexBuffer) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer.indexBuffer);
      gl.drawElements(entity.d.a.gp, buffer.numIndices, gl.UNSIGNED_INT, 0);
    } else {
      gl.drawArrays(entity.d.a.gp, 0, buffer.numIndices);
    }
  }

  _WebGL_listEach(drawEntity, model.g);
  return domNode;
});

function _WebGL_createUniformSetters(gl, model, program, uniformsMap) {
  var glProgram = program.glProgram;
  var currentUniforms = program.currentUniforms;
  var textureCounter = 0;
  var cache = model.f;
  function createUniformSetter(glProgram, uniform) {
    var uniformName = uniform.name;
    var uniformLocation = gl.getUniformLocation(glProgram, uniformName);
    switch (uniform.type) {
      case gl.INT:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform1i(uniformLocation, value);
            currentUniforms[uniformName] = value;
          }
        };
      case gl.FLOAT:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform1f(uniformLocation, value);
            currentUniforms[uniformName] = value;
          }
        };
      case gl.FLOAT_VEC2:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform2f(uniformLocation, value[0], value[1]);
            currentUniforms[uniformName] = value;
          }
        };
      case gl.FLOAT_VEC3:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform3f(uniformLocation, value[0], value[1], value[2]);
            currentUniforms[uniformName] = value;
          }
        };
      case gl.FLOAT_VEC4:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform4f(uniformLocation, value[0], value[1], value[2], value[3]);
            currentUniforms[uniformName] = value;
          }
        };
      case gl.FLOAT_MAT4:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniformMatrix4fv(uniformLocation, false, new Float32Array(value));
            currentUniforms[uniformName] = value;
          }
        };
      case gl.SAMPLER_2D:
        var currentTexture = textureCounter++;
        return function (texture) {
          gl.activeTexture(gl.TEXTURE0 + currentTexture);
          var tex = cache.textures.get(texture);
          if (!tex) {
            tex = texture.hp(gl);
            cache.textures.set(texture, tex);
          }
          gl.bindTexture(gl.TEXTURE_2D, tex);
          if (currentUniforms[uniformName] !== texture) {
            gl.uniform1i(uniformLocation, currentTexture);
            currentUniforms[uniformName] = texture;
          }
        };
      case gl.BOOL:
        return function (value) {
          if (currentUniforms[uniformName] !== value) {
            gl.uniform1i(uniformLocation, value);
            currentUniforms[uniformName] = value;
          }
        };
      default:
        return function () { };
    }
  }

  var uniformSetters = {};
  var numUniforms = gl.getProgramParameter(glProgram, gl.ACTIVE_UNIFORMS);
  for (var i = 0; i < numUniforms; i++) {
    var uniform = gl.getActiveUniform(glProgram, i);
    uniformSetters[uniformsMap[uniform.name] || uniform.name] = createUniformSetter(glProgram, uniform);
  }

  return uniformSetters;
}

function _WebGL_setUniforms(setters, values) {
  Object.keys(values).forEach(function (name) {
    var setter = setters[name];
    if (setter) {
      setter(values[name]);
    }
  });
}

// VIRTUAL-DOM WIDGET

// eslint-disable-next-line no-unused-vars
var _WebGL_toHtml = F3(function (options, factList, entities) {
  return _VirtualDom_custom(
    factList,
    {
      g: entities,
      f: {},
      h: options
    },
    _WebGL_render,
    _WebGL_diff
  );
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableAlpha = F2(function (options, option) {
  options.contextAttributes.alpha = true;
  options.contextAttributes.premultipliedAlpha = option.a;
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableDepth = F2(function (options, option) {
  options.contextAttributes.depth = true;
  options.sceneSettings.push(function (gl) {
    gl.clearDepth(option.a);
  });
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableStencil = F2(function (options, option) {
  options.contextAttributes.stencil = true;
  options.sceneSettings.push(function (gl) {
    gl.clearStencil(option.a);
  });
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableAntialias = F2(function (options, option) {
  options.contextAttributes.antialias = true;
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enableClearColor = F2(function (options, option) {
  options.sceneSettings.push(function (gl) {
    gl.clearColor(option.a, option.b, option.c, option.d);
  });
});

// eslint-disable-next-line no-unused-vars
var _WebGL_enablePreserveDrawingBuffer = F2(function (options, option) {
  options.contextAttributes.preserveDrawingBuffer = true;
});

/**
 *  Creates canvas and schedules initial _WebGL_drawGL
 *  @param {Object} model
 *  @param {Object} model.f that may contain the following properties:
           gl, shaders, programs, buffers, textures
 *  @param {List<Option>} model.h list of options coming from Elm
 *  @param {List<Entity>} model.g list of entities coming from Elm
 *  @return {HTMLElement} <canvas> if WebGL is supported, otherwise a <div>
 */
function _WebGL_render(model) {
  var options = {
    contextAttributes: {
      alpha: false,
      depth: false,
      stencil: false,
      antialias: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false
    },
    sceneSettings: []
  };

  _WebGL_listEach(function (option) {
    return A2($elm_explorations$webgl$WebGL$Internal$enableOption, options, option);
  }, model.h);

  var canvas = _VirtualDom_doc.createElement('canvas');
  var gl = canvas.getContext && (
    canvas.getContext('webgl', options.contextAttributes) ||
    canvas.getContext('experimental-webgl', options.contextAttributes)
  );

  if (gl && typeof WeakMap !== 'undefined') {
    options.sceneSettings.forEach(function (sceneSetting) {
      sceneSetting(gl);
    });

    // Activate extensions
    gl.getExtension('OES_standard_derivatives');
    gl.getExtension('OES_element_index_uint');

    model.f.gl = gl;

    // Cache the current settings in order to diff them to avoid redundant calls
    // https://emscripten.org/docs/optimizing/Optimizing-WebGL.html#avoid-redundant-calls
    model.f.toggle = false; // used to diff the settings from the previous and current draw calls
    model.f.blend = { enabled: false, toggle: false };
    model.f.depthTest = { enabled: false, toggle: false };
    model.f.stencilTest = { enabled: false, toggle: false };
    model.f.scissor = { enabled: false, toggle: false };
    model.f.colorMask = { enabled: false, toggle: false };
    model.f.cullFace = { enabled: false, toggle: false };
    model.f.polygonOffset = { enabled: false, toggle: false };
    model.f.sampleCoverage = { enabled: false, toggle: false };
    model.f.sampleAlphaToCoverage = { enabled: false, toggle: false };

    model.f.shaders = [];
    model.f.programs = {};
    model.f.lastProgId = null;
    model.f.buffers = new WeakMap();
    model.f.textures = new WeakMap();
    // Memorize the initial stencil write mask, because
    // browsers may have different number of stencil bits
    model.f.STENCIL_WRITEMASK = gl.getParameter(gl.STENCIL_WRITEMASK);

    // Render for the first time.
    // This has to be done in animation frame,
    // because the canvas is not in the DOM yet
    _WebGL_rAF(function () {
      return A2(_WebGL_drawGL, model, canvas);
    });

  } else {
    canvas = _VirtualDom_doc.createElement('div');
    canvas.innerHTML = '<a href="https://get.webgl.org/">Enable WebGL</a> to see this content!';
  }

  return canvas;
}

function _WebGL_diff(oldModel, newModel) {
  newModel.f = oldModel.f;
  return _WebGL_drawGL(newModel);
}
var $elm$core$List$cons = _List_cons;
var $elm$core$Elm$JsArray$foldr = _JsArray_foldr;
var $elm$core$Array$foldr = F3(
	function (func, baseCase, _v0) {
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = F2(
			function (node, acc) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldr, helper, acc, subTree);
				} else {
					var values = node.a;
					return A3($elm$core$Elm$JsArray$foldr, func, acc, values);
				}
			});
		return A3(
			$elm$core$Elm$JsArray$foldr,
			helper,
			A3($elm$core$Elm$JsArray$foldr, func, baseCase, tail),
			tree);
	});
var $elm$core$Array$toList = function (array) {
	return A3($elm$core$Array$foldr, $elm$core$List$cons, _List_Nil, array);
};
var $elm$core$Dict$foldr = F3(
	function (func, acc, t) {
		foldr:
		while (true) {
			if (t.$ === -2) {
				return acc;
			} else {
				var key = t.b;
				var value = t.c;
				var left = t.d;
				var right = t.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldr, func, acc, right)),
					$temp$t = left;
				func = $temp$func;
				acc = $temp$acc;
				t = $temp$t;
				continue foldr;
			}
		}
	});
var $elm$core$Dict$toList = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, list) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(key, value),
					list);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Dict$keys = function (dict) {
	return A3(
		$elm$core$Dict$foldr,
		F3(
			function (key, value, keyList) {
				return A2($elm$core$List$cons, key, keyList);
			}),
		_List_Nil,
		dict);
};
var $elm$core$Set$toList = function (_v0) {
	var dict = _v0;
	return $elm$core$Dict$keys(dict);
};
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$GT = 2;
var $elm$core$Basics$LT = 0;
var $elm$core$Result$Err = function (a) {
	return {$: 1, a: a};
};
var $elm$json$Json$Decode$Failure = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $elm$json$Json$Decode$Field = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$json$Json$Decode$Index = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $elm$core$Result$Ok = function (a) {
	return {$: 0, a: a};
};
var $elm$json$Json$Decode$OneOf = function (a) {
	return {$: 2, a: a};
};
var $elm$core$Basics$False = 1;
var $elm$core$Basics$add = _Basics_add;
var $elm$core$Maybe$Just = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Maybe$Nothing = {$: 1};
var $elm$core$String$all = _String_all;
var $elm$core$Basics$and = _Basics_and;
var $elm$core$Basics$append = _Utils_append;
var $elm$json$Json$Encode$encode = _Json_encode;
var $elm$core$String$fromInt = _String_fromNumber;
var $elm$core$String$join = F2(
	function (sep, chunks) {
		return A2(
			_String_join,
			sep,
			_List_toArray(chunks));
	});
var $elm$core$String$split = F2(
	function (sep, string) {
		return _List_fromArray(
			A2(_String_split, sep, string));
	});
var $elm$json$Json$Decode$indent = function (str) {
	return A2(
		$elm$core$String$join,
		'\n    ',
		A2($elm$core$String$split, '\n', str));
};
var $elm$core$List$foldl = F3(
	function (func, acc, list) {
		foldl:
		while (true) {
			if (!list.b) {
				return acc;
			} else {
				var x = list.a;
				var xs = list.b;
				var $temp$func = func,
					$temp$acc = A2(func, x, acc),
					$temp$list = xs;
				func = $temp$func;
				acc = $temp$acc;
				list = $temp$list;
				continue foldl;
			}
		}
	});
var $elm$core$List$length = function (xs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, i) {
				return i + 1;
			}),
		0,
		xs);
};
var $elm$core$List$map2 = _List_map2;
var $elm$core$Basics$le = _Utils_le;
var $elm$core$Basics$sub = _Basics_sub;
var $elm$core$List$rangeHelp = F3(
	function (lo, hi, list) {
		rangeHelp:
		while (true) {
			if (_Utils_cmp(lo, hi) < 1) {
				var $temp$lo = lo,
					$temp$hi = hi - 1,
					$temp$list = A2($elm$core$List$cons, hi, list);
				lo = $temp$lo;
				hi = $temp$hi;
				list = $temp$list;
				continue rangeHelp;
			} else {
				return list;
			}
		}
	});
var $elm$core$List$range = F2(
	function (lo, hi) {
		return A3($elm$core$List$rangeHelp, lo, hi, _List_Nil);
	});
var $elm$core$List$indexedMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$map2,
			f,
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(xs) - 1),
			xs);
	});
var $elm$core$Char$toCode = _Char_toCode;
var $elm$core$Char$isLower = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (97 <= code) && (code <= 122);
};
var $elm$core$Char$isUpper = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 90) && (65 <= code);
};
var $elm$core$Basics$or = _Basics_or;
var $elm$core$Char$isAlpha = function (_char) {
	return $elm$core$Char$isLower(_char) || $elm$core$Char$isUpper(_char);
};
var $elm$core$Char$isDigit = function (_char) {
	var code = $elm$core$Char$toCode(_char);
	return (code <= 57) && (48 <= code);
};
var $elm$core$Char$isAlphaNum = function (_char) {
	return $elm$core$Char$isLower(_char) || ($elm$core$Char$isUpper(_char) || $elm$core$Char$isDigit(_char));
};
var $elm$core$List$reverse = function (list) {
	return A3($elm$core$List$foldl, $elm$core$List$cons, _List_Nil, list);
};
var $elm$core$String$uncons = _String_uncons;
var $elm$json$Json$Decode$errorOneOf = F2(
	function (i, error) {
		return '\n\n(' + ($elm$core$String$fromInt(i + 1) + (') ' + $elm$json$Json$Decode$indent(
			$elm$json$Json$Decode$errorToString(error))));
	});
var $elm$json$Json$Decode$errorToString = function (error) {
	return A2($elm$json$Json$Decode$errorToStringHelp, error, _List_Nil);
};
var $elm$json$Json$Decode$errorToStringHelp = F2(
	function (error, context) {
		errorToStringHelp:
		while (true) {
			switch (error.$) {
				case 0:
					var f = error.a;
					var err = error.b;
					var isSimple = function () {
						var _v1 = $elm$core$String$uncons(f);
						if (_v1.$ === 1) {
							return false;
						} else {
							var _v2 = _v1.a;
							var _char = _v2.a;
							var rest = _v2.b;
							return $elm$core$Char$isAlpha(_char) && A2($elm$core$String$all, $elm$core$Char$isAlphaNum, rest);
						}
					}();
					var fieldName = isSimple ? ('.' + f) : ('[\'' + (f + '\']'));
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, fieldName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 1:
					var i = error.a;
					var err = error.b;
					var indexName = '[' + ($elm$core$String$fromInt(i) + ']');
					var $temp$error = err,
						$temp$context = A2($elm$core$List$cons, indexName, context);
					error = $temp$error;
					context = $temp$context;
					continue errorToStringHelp;
				case 2:
					var errors = error.a;
					if (!errors.b) {
						return 'Ran into a Json.Decode.oneOf with no possibilities' + function () {
							if (!context.b) {
								return '!';
							} else {
								return ' at json' + A2(
									$elm$core$String$join,
									'',
									$elm$core$List$reverse(context));
							}
						}();
					} else {
						if (!errors.b.b) {
							var err = errors.a;
							var $temp$error = err,
								$temp$context = context;
							error = $temp$error;
							context = $temp$context;
							continue errorToStringHelp;
						} else {
							var starter = function () {
								if (!context.b) {
									return 'Json.Decode.oneOf';
								} else {
									return 'The Json.Decode.oneOf at json' + A2(
										$elm$core$String$join,
										'',
										$elm$core$List$reverse(context));
								}
							}();
							var introduction = starter + (' failed in the following ' + ($elm$core$String$fromInt(
								$elm$core$List$length(errors)) + ' ways:'));
							return A2(
								$elm$core$String$join,
								'\n\n',
								A2(
									$elm$core$List$cons,
									introduction,
									A2($elm$core$List$indexedMap, $elm$json$Json$Decode$errorOneOf, errors)));
						}
					}
				default:
					var msg = error.a;
					var json = error.b;
					var introduction = function () {
						if (!context.b) {
							return 'Problem with the given value:\n\n';
						} else {
							return 'Problem with the value at json' + (A2(
								$elm$core$String$join,
								'',
								$elm$core$List$reverse(context)) + ':\n\n    ');
						}
					}();
					return introduction + ($elm$json$Json$Decode$indent(
						A2($elm$json$Json$Encode$encode, 4, json)) + ('\n\n' + msg));
			}
		}
	});
var $elm$core$Array$branchFactor = 32;
var $elm$core$Array$Array_elm_builtin = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $elm$core$Elm$JsArray$empty = _JsArray_empty;
var $elm$core$Basics$ceiling = _Basics_ceiling;
var $elm$core$Basics$fdiv = _Basics_fdiv;
var $elm$core$Basics$logBase = F2(
	function (base, number) {
		return _Basics_log(number) / _Basics_log(base);
	});
var $elm$core$Basics$toFloat = _Basics_toFloat;
var $elm$core$Array$shiftStep = $elm$core$Basics$ceiling(
	A2($elm$core$Basics$logBase, 2, $elm$core$Array$branchFactor));
var $elm$core$Array$empty = A4($elm$core$Array$Array_elm_builtin, 0, $elm$core$Array$shiftStep, $elm$core$Elm$JsArray$empty, $elm$core$Elm$JsArray$empty);
var $elm$core$Elm$JsArray$initialize = _JsArray_initialize;
var $elm$core$Array$Leaf = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Basics$apL = F2(
	function (f, x) {
		return f(x);
	});
var $elm$core$Basics$apR = F2(
	function (x, f) {
		return f(x);
	});
var $elm$core$Basics$eq = _Utils_equal;
var $elm$core$Basics$floor = _Basics_floor;
var $elm$core$Elm$JsArray$length = _JsArray_length;
var $elm$core$Basics$gt = _Utils_gt;
var $elm$core$Basics$max = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) > 0) ? x : y;
	});
var $elm$core$Basics$mul = _Basics_mul;
var $elm$core$Array$SubTree = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Elm$JsArray$initializeFromList = _JsArray_initializeFromList;
var $elm$core$Array$compressNodes = F2(
	function (nodes, acc) {
		compressNodes:
		while (true) {
			var _v0 = A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodes);
			var node = _v0.a;
			var remainingNodes = _v0.b;
			var newAcc = A2(
				$elm$core$List$cons,
				$elm$core$Array$SubTree(node),
				acc);
			if (!remainingNodes.b) {
				return $elm$core$List$reverse(newAcc);
			} else {
				var $temp$nodes = remainingNodes,
					$temp$acc = newAcc;
				nodes = $temp$nodes;
				acc = $temp$acc;
				continue compressNodes;
			}
		}
	});
var $elm$core$Tuple$first = function (_v0) {
	var x = _v0.a;
	return x;
};
var $elm$core$Array$treeFromBuilder = F2(
	function (nodeList, nodeListSize) {
		treeFromBuilder:
		while (true) {
			var newNodeSize = $elm$core$Basics$ceiling(nodeListSize / $elm$core$Array$branchFactor);
			if (newNodeSize === 1) {
				return A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, nodeList).a;
			} else {
				var $temp$nodeList = A2($elm$core$Array$compressNodes, nodeList, _List_Nil),
					$temp$nodeListSize = newNodeSize;
				nodeList = $temp$nodeList;
				nodeListSize = $temp$nodeListSize;
				continue treeFromBuilder;
			}
		}
	});
var $elm$core$Array$builderToArray = F2(
	function (reverseNodeList, builder) {
		if (!builder.s) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.w),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.w);
		} else {
			var treeLen = builder.s * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.H) : builder.H;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.s);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.w) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.w);
		}
	});
var $elm$core$Basics$idiv = _Basics_idiv;
var $elm$core$Basics$lt = _Utils_lt;
var $elm$core$Array$initializeHelp = F5(
	function (fn, fromIndex, len, nodeList, tail) {
		initializeHelp:
		while (true) {
			if (fromIndex < 0) {
				return A2(
					$elm$core$Array$builderToArray,
					false,
					{H: nodeList, s: (len / $elm$core$Array$branchFactor) | 0, w: tail});
			} else {
				var leaf = $elm$core$Array$Leaf(
					A3($elm$core$Elm$JsArray$initialize, $elm$core$Array$branchFactor, fromIndex, fn));
				var $temp$fn = fn,
					$temp$fromIndex = fromIndex - $elm$core$Array$branchFactor,
					$temp$len = len,
					$temp$nodeList = A2($elm$core$List$cons, leaf, nodeList),
					$temp$tail = tail;
				fn = $temp$fn;
				fromIndex = $temp$fromIndex;
				len = $temp$len;
				nodeList = $temp$nodeList;
				tail = $temp$tail;
				continue initializeHelp;
			}
		}
	});
var $elm$core$Basics$remainderBy = _Basics_remainderBy;
var $elm$core$Array$initialize = F2(
	function (len, fn) {
		if (len <= 0) {
			return $elm$core$Array$empty;
		} else {
			var tailLen = len % $elm$core$Array$branchFactor;
			var tail = A3($elm$core$Elm$JsArray$initialize, tailLen, len - tailLen, fn);
			var initialFromIndex = (len - tailLen) - $elm$core$Array$branchFactor;
			return A5($elm$core$Array$initializeHelp, fn, initialFromIndex, len, _List_Nil, tail);
		}
	});
var $elm$core$Basics$True = 0;
var $elm$core$Result$isOk = function (result) {
	if (!result.$) {
		return true;
	} else {
		return false;
	}
};
var $elm$json$Json$Decode$andThen = _Json_andThen;
var $elm$json$Json$Decode$bool = _Json_decodeBool;
var $elm$json$Json$Decode$map = _Json_map1;
var $elm$json$Json$Decode$map2 = _Json_map2;
var $elm$json$Json$Decode$succeed = _Json_succeed;
var $elm$virtual_dom$VirtualDom$toHandlerInt = function (handler) {
	switch (handler.$) {
		case 0:
			return 0;
		case 1:
			return 1;
		case 2:
			return 2;
		default:
			return 3;
	}
};
var $elm$browser$Browser$External = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$Internal = function (a) {
	return {$: 0, a: a};
};
var $elm$core$Basics$identity = function (x) {
	return x;
};
var $elm$browser$Browser$Dom$NotFound = $elm$core$Basics$identity;
var $elm$url$Url$Http = 0;
var $elm$url$Url$Https = 1;
var $elm$url$Url$Url = F6(
	function (protocol, host, port_, path, query, fragment) {
		return {fL: fragment, fP: host, b4: path, gC: port_, gF: protocol, gG: query};
	});
var $elm$core$String$contains = _String_contains;
var $elm$core$String$length = _String_length;
var $elm$core$String$slice = _String_slice;
var $elm$core$String$dropLeft = F2(
	function (n, string) {
		return (n < 1) ? string : A3(
			$elm$core$String$slice,
			n,
			$elm$core$String$length(string),
			string);
	});
var $elm$core$String$indexes = _String_indexes;
var $elm$core$String$isEmpty = function (string) {
	return string === '';
};
var $elm$core$String$left = F2(
	function (n, string) {
		return (n < 1) ? '' : A3($elm$core$String$slice, 0, n, string);
	});
var $elm$core$String$toInt = _String_toInt;
var $elm$url$Url$chompBeforePath = F5(
	function (protocol, path, params, frag, str) {
		if ($elm$core$String$isEmpty(str) || A2($elm$core$String$contains, '@', str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, ':', str);
			if (!_v0.b) {
				return $elm$core$Maybe$Just(
					A6($elm$url$Url$Url, protocol, str, $elm$core$Maybe$Nothing, path, params, frag));
			} else {
				if (!_v0.b.b) {
					var i = _v0.a;
					var _v1 = $elm$core$String$toInt(
						A2($elm$core$String$dropLeft, i + 1, str));
					if (_v1.$ === 1) {
						return $elm$core$Maybe$Nothing;
					} else {
						var port_ = _v1;
						return $elm$core$Maybe$Just(
							A6(
								$elm$url$Url$Url,
								protocol,
								A2($elm$core$String$left, i, str),
								port_,
								path,
								params,
								frag));
					}
				} else {
					return $elm$core$Maybe$Nothing;
				}
			}
		}
	});
var $elm$url$Url$chompBeforeQuery = F4(
	function (protocol, params, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '/', str);
			if (!_v0.b) {
				return A5($elm$url$Url$chompBeforePath, protocol, '/', params, frag, str);
			} else {
				var i = _v0.a;
				return A5(
					$elm$url$Url$chompBeforePath,
					protocol,
					A2($elm$core$String$dropLeft, i, str),
					params,
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompBeforeFragment = F3(
	function (protocol, frag, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '?', str);
			if (!_v0.b) {
				return A4($elm$url$Url$chompBeforeQuery, protocol, $elm$core$Maybe$Nothing, frag, str);
			} else {
				var i = _v0.a;
				return A4(
					$elm$url$Url$chompBeforeQuery,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					frag,
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$url$Url$chompAfterProtocol = F2(
	function (protocol, str) {
		if ($elm$core$String$isEmpty(str)) {
			return $elm$core$Maybe$Nothing;
		} else {
			var _v0 = A2($elm$core$String$indexes, '#', str);
			if (!_v0.b) {
				return A3($elm$url$Url$chompBeforeFragment, protocol, $elm$core$Maybe$Nothing, str);
			} else {
				var i = _v0.a;
				return A3(
					$elm$url$Url$chompBeforeFragment,
					protocol,
					$elm$core$Maybe$Just(
						A2($elm$core$String$dropLeft, i + 1, str)),
					A2($elm$core$String$left, i, str));
			}
		}
	});
var $elm$core$String$startsWith = _String_startsWith;
var $elm$url$Url$fromString = function (str) {
	return A2($elm$core$String$startsWith, 'http://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		0,
		A2($elm$core$String$dropLeft, 7, str)) : (A2($elm$core$String$startsWith, 'https://', str) ? A2(
		$elm$url$Url$chompAfterProtocol,
		1,
		A2($elm$core$String$dropLeft, 8, str)) : $elm$core$Maybe$Nothing);
};
var $elm$core$Basics$never = function (_v0) {
	never:
	while (true) {
		var nvr = _v0;
		var $temp$_v0 = nvr;
		_v0 = $temp$_v0;
		continue never;
	}
};
var $elm$core$Task$Perform = $elm$core$Basics$identity;
var $elm$core$Task$succeed = _Scheduler_succeed;
var $elm$core$Task$init = $elm$core$Task$succeed(0);
var $elm$core$List$foldrHelper = F4(
	function (fn, acc, ctr, ls) {
		if (!ls.b) {
			return acc;
		} else {
			var a = ls.a;
			var r1 = ls.b;
			if (!r1.b) {
				return A2(fn, a, acc);
			} else {
				var b = r1.a;
				var r2 = r1.b;
				if (!r2.b) {
					return A2(
						fn,
						a,
						A2(fn, b, acc));
				} else {
					var c = r2.a;
					var r3 = r2.b;
					if (!r3.b) {
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(fn, c, acc)));
					} else {
						var d = r3.a;
						var r4 = r3.b;
						var res = (ctr > 500) ? A3(
							$elm$core$List$foldl,
							fn,
							acc,
							$elm$core$List$reverse(r4)) : A4($elm$core$List$foldrHelper, fn, acc, ctr + 1, r4);
						return A2(
							fn,
							a,
							A2(
								fn,
								b,
								A2(
									fn,
									c,
									A2(fn, d, res))));
					}
				}
			}
		}
	});
var $elm$core$List$foldr = F3(
	function (fn, acc, ls) {
		return A4($elm$core$List$foldrHelper, fn, acc, 0, ls);
	});
var $elm$core$List$map = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, acc) {
					return A2(
						$elm$core$List$cons,
						f(x),
						acc);
				}),
			_List_Nil,
			xs);
	});
var $elm$core$Task$andThen = _Scheduler_andThen;
var $elm$core$Task$map = F2(
	function (func, taskA) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return $elm$core$Task$succeed(
					func(a));
			},
			taskA);
	});
var $elm$core$Task$map2 = F3(
	function (func, taskA, taskB) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return A2(
					$elm$core$Task$andThen,
					function (b) {
						return $elm$core$Task$succeed(
							A2(func, a, b));
					},
					taskB);
			},
			taskA);
	});
var $elm$core$Task$sequence = function (tasks) {
	return A3(
		$elm$core$List$foldr,
		$elm$core$Task$map2($elm$core$List$cons),
		$elm$core$Task$succeed(_List_Nil),
		tasks);
};
var $elm$core$Platform$sendToApp = _Platform_sendToApp;
var $elm$core$Task$spawnCmd = F2(
	function (router, _v0) {
		var task = _v0;
		return _Scheduler_spawn(
			A2(
				$elm$core$Task$andThen,
				$elm$core$Platform$sendToApp(router),
				task));
	});
var $elm$core$Task$onEffects = F3(
	function (router, commands, state) {
		return A2(
			$elm$core$Task$map,
			function (_v0) {
				return 0;
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Task$spawnCmd(router),
					commands)));
	});
var $elm$core$Task$onSelfMsg = F3(
	function (_v0, _v1, _v2) {
		return $elm$core$Task$succeed(0);
	});
var $elm$core$Task$cmdMap = F2(
	function (tagger, _v0) {
		var task = _v0;
		return A2($elm$core$Task$map, tagger, task);
	});
_Platform_effectManagers['Task'] = _Platform_createManager($elm$core$Task$init, $elm$core$Task$onEffects, $elm$core$Task$onSelfMsg, $elm$core$Task$cmdMap);
var $elm$core$Task$command = _Platform_leaf('Task');
var $elm$core$Task$perform = F2(
	function (toMessage, task) {
		return $elm$core$Task$command(
			A2($elm$core$Task$map, toMessage, task));
	});
var $elm$browser$Browser$element = _Browser_element;
var $elm$json$Json$Decode$field = _Json_decodeField;
var $elm$json$Json$Decode$float = _Json_decodeFloat;
var $author$project$Domain$Pond$TerracePond = 1;
var $author$project$Domain$Pond$firstSite = 1;
var $author$project$View$Scene$Palette$Blade = 5;
var $author$project$View$Scene$Palette$RoadsideFlower = 39;
var $elm$core$Basics$cos = _Basics_cos;
var $author$project$View$Scene$Palette$columns = 64;
var $author$project$View$Scene$Palette$Bark = 4;
var $author$project$View$Scene$Palette$Beetle = 30;
var $author$project$View$Scene$Palette$Black = 20;
var $author$project$View$Scene$Palette$Blossom = 3;
var $author$project$View$Scene$Palette$Buoy = 35;
var $author$project$View$Scene$Palette$Cage = 32;
var $author$project$View$Scene$Palette$Carp = 27;
var $author$project$View$Scene$Palette$Dragonfly = 29;
var $author$project$View$Scene$Palette$Funa = 25;
var $author$project$View$Scene$Palette$Leaf = 0;
var $author$project$View$Scene$Palette$LeafWarm = 1;
var $author$project$View$Scene$Palette$Loach = 28;
var $author$project$View$Scene$Palette$Medaka = 26;
var $author$project$View$Scene$Palette$Metal = 33;
var $author$project$View$Scene$Palette$MetalDark = 34;
var $author$project$View$Scene$Palette$Mud = 40;
var $author$project$View$Scene$Palette$Pad = 37;
var $author$project$View$Scene$Palette$PadFlower = 38;
var $author$project$View$Scene$Palette$Pine = 2;
var $author$project$View$Scene$Palette$Red = 22;
var $author$project$View$Scene$Palette$RedDark = 23;
var $author$project$View$Scene$Palette$RedPale = 24;
var $author$project$View$Scene$Palette$Reed = 6;
var $author$project$View$Scene$Palette$ReedHead = 7;
var $author$project$View$Scene$Palette$Shell = 31;
var $author$project$View$Scene$Palette$ShirtBlue = 15;
var $author$project$View$Scene$Palette$ShirtGreen = 17;
var $author$project$View$Scene$Palette$ShirtPink = 18;
var $author$project$View$Scene$Palette$ShirtYellow = 16;
var $author$project$View$Scene$Palette$Skin = 13;
var $author$project$View$Scene$Palette$Stone = 8;
var $author$project$View$Scene$Palette$Straw = 14;
var $author$project$View$Scene$Palette$Thatch = 11;
var $author$project$View$Scene$Palette$Wader = 19;
var $author$project$View$Scene$Palette$Wall = 12;
var $author$project$View$Scene$Palette$Weed = 36;
var $author$project$View$Scene$Palette$White = 21;
var $author$project$View$Scene$Palette$Wood = 9;
var $author$project$View$Scene$Palette$WoodDark = 10;
var $author$project$View$Scene$Palette$paints = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40]);
var $author$project$View$Scene$Palette$column = function (paint) {
	var find = F2(
		function (i, rest) {
			find:
			while (true) {
				if (rest.b) {
					var first = rest.a;
					var more = rest.b;
					if (_Utils_eq(first, paint)) {
						return i;
					} else {
						var $temp$i = i + 1,
							$temp$rest = more;
						i = $temp$i;
						rest = $temp$rest;
						continue find;
					}
				} else {
					return 0;
				}
			}
		});
	return (A2(find, 0, $author$project$View$Scene$Palette$paints) + 0.5) / $author$project$View$Scene$Palette$columns;
};
var $elm$core$List$append = F2(
	function (xs, ys) {
		if (!ys.b) {
			return xs;
		} else {
			return A3($elm$core$List$foldr, $elm$core$List$cons, ys, xs);
		}
	});
var $elm$core$List$concat = function (lists) {
	return A3($elm$core$List$foldr, $elm$core$List$append, _List_Nil, lists);
};
var $elm$core$List$drop = F2(
	function (n, list) {
		drop:
		while (true) {
			if (n <= 0) {
				return list;
			} else {
				if (!list.b) {
					return list;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs;
					n = $temp$n;
					list = $temp$list;
					continue drop;
				}
			}
		}
	});
var $elm$core$List$filter = F2(
	function (isGood, list) {
		return A3(
			$elm$core$List$foldr,
			F2(
				function (x, xs) {
					return isGood(x) ? A2($elm$core$List$cons, x, xs) : xs;
				}),
			_List_Nil,
			list);
	});
var $elm$core$List$map4 = _List_map4;
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $elm$core$Basics$pi = _Basics_pi;
var $elm$core$Basics$sin = _Basics_sin;
var $elm$core$Basics$abs = function (n) {
	return (n < 0) ? (-n) : n;
};
var $elm$core$Basics$not = _Basics_not;
var $author$project$View$Scene$Shape$solid = function (_v0) {
	var a = _v0.a;
	var b = _v0.b;
	var c = _v0.c;
	var same = F2(
		function (p, q) {
			return (($elm$core$Basics$abs(p.cm - q.cm) + $elm$core$Basics$abs(p.cn - q.cn)) + $elm$core$Basics$abs(p.Z - q.Z)) < 1.0e-6;
		});
	return !(A2(same, a, b) || (A2(same, b, c) || A2(same, a, c)));
};
var $elm$core$Basics$sqrt = _Basics_sqrt;
var $elm$core$List$takeReverse = F3(
	function (n, list, kept) {
		takeReverse:
		while (true) {
			if (n <= 0) {
				return kept;
			} else {
				if (!list.b) {
					return kept;
				} else {
					var x = list.a;
					var xs = list.b;
					var $temp$n = n - 1,
						$temp$list = xs,
						$temp$kept = A2($elm$core$List$cons, x, kept);
					n = $temp$n;
					list = $temp$list;
					kept = $temp$kept;
					continue takeReverse;
				}
			}
		}
	});
var $elm$core$List$takeTailRec = F2(
	function (n, list) {
		return $elm$core$List$reverse(
			A3($elm$core$List$takeReverse, n, list, _List_Nil));
	});
var $elm$core$List$takeFast = F3(
	function (ctr, n, list) {
		if (n <= 0) {
			return _List_Nil;
		} else {
			var _v0 = _Utils_Tuple2(n, list);
			_v0$1:
			while (true) {
				_v0$5:
				while (true) {
					if (!_v0.b.b) {
						return list;
					} else {
						if (_v0.b.b.b) {
							switch (_v0.a) {
								case 1:
									break _v0$1;
								case 2:
									var _v2 = _v0.b;
									var x = _v2.a;
									var _v3 = _v2.b;
									var y = _v3.a;
									return _List_fromArray(
										[x, y]);
								case 3:
									if (_v0.b.b.b.b) {
										var _v4 = _v0.b;
										var x = _v4.a;
										var _v5 = _v4.b;
										var y = _v5.a;
										var _v6 = _v5.b;
										var z = _v6.a;
										return _List_fromArray(
											[x, y, z]);
									} else {
										break _v0$5;
									}
								default:
									if (_v0.b.b.b.b && _v0.b.b.b.b.b) {
										var _v7 = _v0.b;
										var x = _v7.a;
										var _v8 = _v7.b;
										var y = _v8.a;
										var _v9 = _v8.b;
										var z = _v9.a;
										var _v10 = _v9.b;
										var w = _v10.a;
										var tl = _v10.b;
										return (ctr > 1000) ? A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A2($elm$core$List$takeTailRec, n - 4, tl))))) : A2(
											$elm$core$List$cons,
											x,
											A2(
												$elm$core$List$cons,
												y,
												A2(
													$elm$core$List$cons,
													z,
													A2(
														$elm$core$List$cons,
														w,
														A3($elm$core$List$takeFast, ctr + 1, n - 4, tl)))));
									} else {
										break _v0$5;
									}
							}
						} else {
							if (_v0.a === 1) {
								break _v0$1;
							} else {
								break _v0$5;
							}
						}
					}
				}
				return list;
			}
			var _v1 = _v0.b;
			var x = _v1.a;
			return _List_fromArray(
				[x]);
		}
	});
var $elm$core$List$take = F2(
	function (n, list) {
		return A3($elm$core$List$takeFast, 0, n, list);
	});
var $author$project$View$Scene$Shape$lathe = F3(
	function (sides, paint, profile) {
		var u = $author$project$View$Scene$Palette$column(paint);
		var ring = F2(
			function (_v3, _v4) {
				var r = _v3.a;
				var z = _v3.b;
				var shade = _v3.c;
				var dr = _v4.a;
				var dz = _v4.b;
				var len = A2(
					$elm$core$Basics$max,
					1.0e-6,
					$elm$core$Basics$sqrt((dr * dr) + (dz * dz)));
				return A2(
					$elm$core$List$map,
					function (k) {
						var a = ((2 * $elm$core$Basics$pi) * k) / sides;
						return {
							V: ($elm$core$Basics$cos(a) * dz) / len,
							as: ($elm$core$Basics$sin(a) * dz) / len,
							at: (-dr) / len,
							c_: u,
							c0: shade,
							cm: r * $elm$core$Basics$cos(a),
							cn: r * $elm$core$Basics$sin(a),
							Z: z
						};
					},
					A2($elm$core$List$range, 0, sides));
			});
		var diff = F2(
			function (_v1, _v2) {
				var r0 = _v1.a;
				var z0 = _v1.b;
				var r1 = _v2.a;
				var z1 = _v2.b;
				return _Utils_Tuple2(r1 - r0, z1 - z0);
			});
		var tangents = function () {
			if (profile.b) {
				var first = profile.a;
				return A3(
					$elm$core$List$map2,
					diff,
					A2($elm$core$List$cons, first, profile),
					_Utils_ap(
						A2($elm$core$List$drop, 1, profile),
						A2(
							$elm$core$List$take,
							1,
							$elm$core$List$reverse(profile))));
			} else {
				return _List_Nil;
			}
		}();
		var rings = A3($elm$core$List$map2, ring, profile, tangents);
		var band = F2(
			function (lower, upper) {
				return $elm$core$List$concat(
					A5(
						$elm$core$List$map4,
						F4(
							function (a, b, c, d) {
								return _List_fromArray(
									[
										_Utils_Tuple3(a, b, c),
										_Utils_Tuple3(a, c, d)
									]);
							}),
						lower,
						A2($elm$core$List$drop, 1, lower),
						A2($elm$core$List$drop, 1, upper),
						upper));
			});
		return A2(
			$elm$core$List$filter,
			$author$project$View$Scene$Shape$solid,
			$elm$core$List$concat(
				A3(
					$elm$core$List$map2,
					band,
					rings,
					A2($elm$core$List$drop, 1, rings))));
	});
var $author$project$View$Scene$Shape$ball = F3(
	function (sides, rings, paint) {
		return A3(
			$author$project$View$Scene$Shape$lathe,
			sides,
			paint,
			A2(
				$elm$core$List$map,
				function (i) {
					var a = ($elm$core$Basics$pi * i) / rings;
					return _Utils_Tuple3(
						((!i) || _Utils_eq(i, rings)) ? 0 : $elm$core$Basics$sin(a),
						-$elm$core$Basics$cos(a),
						0.5 - (0.5 * $elm$core$Basics$cos(a)));
				},
				A2($elm$core$List$range, 0, rings)));
	});
var $author$project$View$Scene$Palette$hash = function (n) {
	var x = $elm$core$Basics$sin((n * 12.9898) + 78.233) * 43758.5453;
	return x - $elm$core$Basics$floor(x);
};
var $author$project$View$Scene$Shape$mapVertices = function (fn) {
	return $elm$core$List$map(
		function (_v0) {
			var a = _v0.a;
			var b = _v0.b;
			var c = _v0.c;
			return _Utils_Tuple3(
				fn(a),
				fn(b),
				fn(c));
		});
};
var $author$project$View$Scene$Shape$move = F3(
	function (dx, dy, dz) {
		return $author$project$View$Scene$Shape$mapVertices(
			function (p) {
				return _Utils_update(
					p,
					{cm: p.cm + dx, cn: p.cn + dy, Z: p.Z + dz});
			});
	});
var $author$project$Domain$Pond$Cell = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $author$project$Domain$Pond$Water = 2;
var $author$project$Domain$Pond$WaterCell = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$core$Maybe$andThen = F2(
	function (callback, maybeValue) {
		if (!maybeValue.$) {
			var value = maybeValue.a;
			return callback(value);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $author$project$Domain$Pond$cols = 24;
var $elm$core$List$maybeCons = F3(
	function (f, mx, xs) {
		var _v0 = f(mx);
		if (!_v0.$) {
			var x = _v0.a;
			return A2($elm$core$List$cons, x, xs);
		} else {
			return xs;
		}
	});
var $elm$core$List$filterMap = F2(
	function (f, xs) {
		return A3(
			$elm$core$List$foldr,
			$elm$core$List$maybeCons(f),
			_List_Nil,
			xs);
	});
var $elm$core$Elm$JsArray$foldl = _JsArray_foldl;
var $elm$core$Array$foldl = F3(
	function (func, baseCase, _v0) {
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = F2(
			function (node, acc) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldl, helper, acc, subTree);
				} else {
					var values = node.a;
					return A3($elm$core$Elm$JsArray$foldl, func, acc, values);
				}
			});
		return A3(
			$elm$core$Elm$JsArray$foldl,
			func,
			A3($elm$core$Elm$JsArray$foldl, helper, baseCase, tree),
			tail);
	});
var $elm$core$Array$fromListHelp = F3(
	function (list, nodeList, nodeListSize) {
		fromListHelp:
		while (true) {
			var _v0 = A2($elm$core$Elm$JsArray$initializeFromList, $elm$core$Array$branchFactor, list);
			var jsArray = _v0.a;
			var remainingItems = _v0.b;
			if (_Utils_cmp(
				$elm$core$Elm$JsArray$length(jsArray),
				$elm$core$Array$branchFactor) < 0) {
				return A2(
					$elm$core$Array$builderToArray,
					true,
					{H: nodeList, s: nodeListSize, w: jsArray});
			} else {
				var $temp$list = remainingItems,
					$temp$nodeList = A2(
					$elm$core$List$cons,
					$elm$core$Array$Leaf(jsArray),
					nodeList),
					$temp$nodeListSize = nodeListSize + 1;
				list = $temp$list;
				nodeList = $temp$nodeList;
				nodeListSize = $temp$nodeListSize;
				continue fromListHelp;
			}
		}
	});
var $elm$core$Array$fromList = function (list) {
	if (!list.b) {
		return $elm$core$Array$empty;
	} else {
		return A3($elm$core$Array$fromListHelp, list, _List_Nil, 0);
	}
};
var $elm$core$Bitwise$and = _Bitwise_and;
var $elm$core$Bitwise$shiftRightZfBy = _Bitwise_shiftRightZfBy;
var $elm$core$Array$bitMask = 4294967295 >>> (32 - $elm$core$Array$shiftStep);
var $elm$core$Basics$ge = _Utils_ge;
var $elm$core$Elm$JsArray$unsafeGet = _JsArray_unsafeGet;
var $elm$core$Array$getHelp = F3(
	function (shift, index, tree) {
		getHelp:
		while (true) {
			var pos = $elm$core$Array$bitMask & (index >>> shift);
			var _v0 = A2($elm$core$Elm$JsArray$unsafeGet, pos, tree);
			if (!_v0.$) {
				var subTree = _v0.a;
				var $temp$shift = shift - $elm$core$Array$shiftStep,
					$temp$index = index,
					$temp$tree = subTree;
				shift = $temp$shift;
				index = $temp$index;
				tree = $temp$tree;
				continue getHelp;
			} else {
				var values = _v0.a;
				return A2($elm$core$Elm$JsArray$unsafeGet, $elm$core$Array$bitMask & index, values);
			}
		}
	});
var $elm$core$Bitwise$shiftLeftBy = _Bitwise_shiftLeftBy;
var $elm$core$Array$tailIndex = function (len) {
	return (len >>> 5) << 5;
};
var $elm$core$Array$get = F2(
	function (index, _v0) {
		var len = _v0.a;
		var startShift = _v0.b;
		var tree = _v0.c;
		var tail = _v0.d;
		return ((index < 0) || (_Utils_cmp(index, len) > -1)) ? $elm$core$Maybe$Nothing : ((_Utils_cmp(
			index,
			$elm$core$Array$tailIndex(len)) > -1) ? $elm$core$Maybe$Just(
			A2($elm$core$Elm$JsArray$unsafeGet, $elm$core$Array$bitMask & index, tail)) : $elm$core$Maybe$Just(
			A3($elm$core$Array$getHelp, startShift, index, tree)));
	});
var $elm$core$Array$length = function (_v0) {
	var len = _v0.a;
	return len;
};
var $author$project$Domain$Pond$DamShore = 0;
var $author$project$Domain$Pond$Embankment = 1;
var $author$project$Domain$Pond$Land = 0;
var $author$project$Domain$Pond$NaturalShore = 1;
var $author$project$Domain$Pond$Offshore = 2;
var $elm$core$List$concatMap = F2(
	function (f, list) {
		return $elm$core$List$concat(
			A2($elm$core$List$map, f, list));
	});
var $author$project$Domain$Pond$basin = function (site) {
	if (!site) {
		return {el: 11.8, es: 13.6, e3: 0.1, e5: 1.45};
	} else {
		return {el: 4.4, es: 5, e3: 0.1, e5: 0.62};
	}
};
var $elm$core$Basics$min = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) < 0) ? x : y;
	});
var $elm$core$Basics$atan2 = _Basics_atan2;
var $author$project$Domain$Pond$normalizedRadius = F3(
	function (site, x, y) {
		var shape = $author$project$Domain$Pond$basin(site);
		var fy = ((y + 0.5) - 14) / shape.es;
		var fx = ((x + 0.5) - 12) / shape.el;
		var theta = A2($elm$core$Basics$atan2, fy, fx);
		var wobble = (1 + (0.07 * $elm$core$Basics$sin((3 * theta) + 0.4))) + (0.05 * $elm$core$Basics$sin((7 * theta) + 1.3));
		return $elm$core$Basics$sqrt((fx * fx) + (fy * fy)) * wobble;
	});
var $author$project$Domain$Pond$depthAt = F3(
	function (site, x, y) {
		var towardDam = 0.5 + (0.5 * (y / 13));
		var r = A2(
			$elm$core$Basics$min,
			1,
			A3($author$project$Domain$Pond$normalizedRadius, site, x, y));
		var _v0 = $author$project$Domain$Pond$basin(site);
		var shoal = _v0.e3;
		var slope = _v0.e5;
		return shoal + ((slope * (1 - r)) * towardDam);
	});
var $elm$core$List$any = F2(
	function (isOkay, list) {
		any:
		while (true) {
			if (!list.b) {
				return false;
			} else {
				var x = list.a;
				var xs = list.b;
				if (isOkay(x)) {
					return true;
				} else {
					var $temp$isOkay = isOkay,
						$temp$list = xs;
					isOkay = $temp$isOkay;
					list = $temp$list;
					continue any;
				}
			}
		}
	});
var $elm$core$List$member = F2(
	function (x, xs) {
		return A2(
			$elm$core$List$any,
			function (a) {
				return _Utils_eq(a, x);
			},
			xs);
	});
var $elm$core$Basics$modBy = _Basics_modBy;
var $elm$core$Basics$neq = _Utils_notEqual;
var $author$project$Domain$Pond$rows = 16;
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $author$project$Domain$Pond$makeTile = F4(
	function (site, terrainArray, waterAt, i) {
		var y = (i / $author$project$Domain$Pond$cols) | 0;
		var x = A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i);
		var terrain = A2(
			$elm$core$Maybe$withDefault,
			0,
			A2($elm$core$Array$get, i, terrainArray));
		var around = A2(
			$elm$core$List$map,
			function (_v1) {
				var ax = _v1.a;
				var ay = _v1.b;
				return ((ax < 0) || ((ay < 0) || ((_Utils_cmp(ax, $author$project$Domain$Pond$cols) > -1) || (_Utils_cmp(ay, $author$project$Domain$Pond$rows) > -1)))) ? 0 : A2(
					$elm$core$Maybe$withDefault,
					0,
					A2($elm$core$Array$get, (ay * $author$project$Domain$Pond$cols) + ax, terrainArray));
			},
			A2(
				$elm$core$List$filter,
				function (_v0) {
					var ax = _v0.a;
					var ay = _v0.b;
					return !_Utils_eq(
						_Utils_Tuple2(ax, ay),
						_Utils_Tuple2(x, y));
				},
				A2(
					$elm$core$List$concatMap,
					function (dy) {
						return A2(
							$elm$core$List$map,
							function (dx) {
								return _Utils_Tuple2(x + dx, y + dy);
							},
							_List_fromArray(
								[-1, 0, 1]));
					},
					_List_fromArray(
						[-1, 0, 1]))));
		var shore = A2($elm$core$List$member, 1, around) ? 0 : (A2($elm$core$List$member, 0, around) ? 1 : 2);
		return {
			by: (terrain === 2) ? A3($author$project$Domain$Pond$depthAt, site, x, y) : 0,
			fx: A2($author$project$Domain$Pond$Cell, site, i),
			gN: i,
			dV: shore,
			e8: terrain,
			fh: waterAt(i),
			cm: x,
			cn: y
		};
	});
var $elm$core$Elm$JsArray$map = _JsArray_map;
var $elm$core$Array$map = F2(
	function (func, _v0) {
		var len = _v0.a;
		var startShift = _v0.b;
		var tree = _v0.c;
		var tail = _v0.d;
		var helper = function (node) {
			if (!node.$) {
				var subTree = node.a;
				return $elm$core$Array$SubTree(
					A2($elm$core$Elm$JsArray$map, helper, subTree));
			} else {
				var values = node.a;
				return $elm$core$Array$Leaf(
					A2($elm$core$Elm$JsArray$map, func, values));
			}
		};
		return A4(
			$elm$core$Array$Array_elm_builtin,
			len,
			startShift,
			A2($elm$core$Elm$JsArray$map, helper, tree),
			A2($elm$core$Elm$JsArray$map, func, tail));
	});
var $elm$core$Maybe$map = F2(
	function (f, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return $elm$core$Maybe$Just(
				f(value));
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $author$project$Domain$Pond$cellAt = F3(
	function (site, x, y) {
		return ((x < 0) || ((y < 0) || ((_Utils_cmp(x, $author$project$Domain$Pond$cols) > -1) || (_Utils_cmp(y, $author$project$Domain$Pond$rows) > -1)))) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
			A2($author$project$Domain$Pond$Cell, site, (y * $author$project$Domain$Pond$cols) + x));
	});
var $author$project$Domain$Pond$offset = F2(
	function (_v0, _v1) {
		var dx = _v0.a;
		var dy = _v0.b;
		var site = _v1.a;
		var i = _v1.b;
		return A3(
			$author$project$Domain$Pond$cellAt,
			site,
			A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i) + dx,
			((i / $author$project$Domain$Pond$cols) | 0) + dy);
	});
var $elm$core$Array$repeat = F2(
	function (n, e) {
		return A2(
			$elm$core$Array$initialize,
			n,
			function (_v0) {
				return e;
			});
	});
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
var $elm$core$Elm$JsArray$unsafeSet = _JsArray_unsafeSet;
var $elm$core$Array$setHelp = F4(
	function (shift, index, value, tree) {
		var pos = $elm$core$Array$bitMask & (index >>> shift);
		var _v0 = A2($elm$core$Elm$JsArray$unsafeGet, pos, tree);
		if (!_v0.$) {
			var subTree = _v0.a;
			var newSub = A4($elm$core$Array$setHelp, shift - $elm$core$Array$shiftStep, index, value, subTree);
			return A3(
				$elm$core$Elm$JsArray$unsafeSet,
				pos,
				$elm$core$Array$SubTree(newSub),
				tree);
		} else {
			var values = _v0.a;
			var newLeaf = A3($elm$core$Elm$JsArray$unsafeSet, $elm$core$Array$bitMask & index, value, values);
			return A3(
				$elm$core$Elm$JsArray$unsafeSet,
				pos,
				$elm$core$Array$Leaf(newLeaf),
				tree);
		}
	});
var $elm$core$Array$set = F3(
	function (index, value, array) {
		var len = array.a;
		var startShift = array.b;
		var tree = array.c;
		var tail = array.d;
		return ((index < 0) || (_Utils_cmp(index, len) > -1)) ? array : ((_Utils_cmp(
			index,
			$elm$core$Array$tailIndex(len)) > -1) ? A4(
			$elm$core$Array$Array_elm_builtin,
			len,
			startShift,
			tree,
			A3($elm$core$Elm$JsArray$unsafeSet, $elm$core$Array$bitMask & index, value, tail)) : A4(
			$elm$core$Array$Array_elm_builtin,
			len,
			startShift,
			A4($elm$core$Array$setHelp, startShift, index, value, tree),
			tail));
	});
var $author$project$Domain$Pond$terrainAt = F2(
	function (site, i) {
		var y = (i / $author$project$Domain$Pond$cols) | 0;
		var x = A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i);
		return ((y === 14) && ((x >= 1) && (x <= 22))) ? 1 : (((y <= 13) && (A3($author$project$Domain$Pond$normalizedRadius, site, x, y) < 1)) ? 2 : 0);
	});
var $author$project$Domain$Pond$survey = function (site) {
	var terrains = A2(
		$elm$core$Array$initialize,
		$author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows,
		$author$project$Domain$Pond$terrainAt(site));
	var waterGrid = $elm$core$Array$fromList(
		A2(
			$elm$core$List$filter,
			function (i) {
				return _Utils_eq(
					A2($elm$core$Array$get, i, terrains),
					$elm$core$Maybe$Just(2));
			},
			A2($elm$core$List$range, 0, ($author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows) - 1)));
	var ordinals = A3(
		$elm$core$Array$foldl,
		F2(
			function (g, _v1) {
				var k = _v1.a;
				var acc = _v1.b;
				return _Utils_Tuple2(
					k + 1,
					A3(
						$elm$core$Array$set,
						g,
						$elm$core$Maybe$Just(k),
						acc));
			}),
		_Utils_Tuple2(
			0,
			A2($elm$core$Array$repeat, $author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows, $elm$core$Maybe$Nothing)),
		waterGrid).b;
	var waterAt = function (i) {
		return A2(
			$elm$core$Maybe$map,
			$author$project$Domain$Pond$WaterCell(site),
			A2(
				$elm$core$Maybe$andThen,
				$elm$core$Basics$identity,
				A2($elm$core$Array$get, i, ordinals)));
	};
	var n = A2(
		$elm$core$Basics$max,
		1,
		$elm$core$Array$length(waterGrid));
	var around = function (g) {
		return A2(
			$elm$core$List$filterMap,
			function (d) {
				return A2(
					$elm$core$Maybe$andThen,
					function (_v0) {
						var i = _v0.b;
						return waterAt(i);
					},
					A2(
						$author$project$Domain$Pond$offset,
						d,
						A2($author$project$Domain$Pond$Cell, site, g)));
			},
			_List_fromArray(
				[
					_Utils_Tuple2(0, -1),
					_Utils_Tuple2(0, 1),
					_Utils_Tuple2(-1, 0),
					_Utils_Tuple2(1, 0)
				]));
	};
	return {
		ee: A3(
			$elm$core$Array$foldl,
			F2(
				function (g, acc) {
					return {
						cm: acc.cm + (A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, g) / n),
						cn: acc.cn + (((g / $author$project$Domain$Pond$cols) | 0) / n)
					};
				}),
			{cm: 0, cn: 0},
			waterGrid),
		eF: A2($elm$core$Array$map, around, waterGrid),
		d$: A2(
			$elm$core$Array$initialize,
			$author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows,
			A3($author$project$Domain$Pond$makeTile, site, terrains, waterAt)),
		fi: A2(
			$elm$core$List$map,
			$author$project$Domain$Pond$WaterCell(site),
			A2(
				$elm$core$List$range,
				0,
				$elm$core$Array$length(waterGrid) - 1)),
		d1: waterGrid
	};
};
var $author$project$Domain$Pond$terrace = $author$project$Domain$Pond$survey(1);
var $author$project$Domain$Pond$ValleyPond = 0;
var $author$project$Domain$Pond$valley = $author$project$Domain$Pond$survey(0);
var $author$project$Domain$Pond$chartOf = function (site) {
	if (!site) {
		return $author$project$Domain$Pond$valley;
	} else {
		return $author$project$Domain$Pond$terrace;
	}
};
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $author$project$Domain$Pond$allTiles = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Pond$chartOf,
	A2(
		$elm$core$Basics$composeR,
		function ($) {
			return $.d$;
		},
		$elm$core$Array$toList));
var $author$project$View$Scene$Ground$bedAt = function (depth) {
	return (-0.12) - (0.85 * depth);
};
var $author$project$View$Scene$Ground$bedOf = function (t) {
	return $author$project$View$Scene$Ground$bedAt(t.by);
};
var $author$project$View$Scene$Ground$centerOf = function (t) {
	return _Utils_Tuple2(t.cm - 11.5, 7.5 - t.cn);
};
var $author$project$View$Scene$Ground$lift = F2(
	function (site, y) {
		if (!site) {
			return 0;
		} else {
			return (y < 3) ? 0 : ((y < 6) ? 0.6 : ((y < 9) ? 1.2 : 1.8));
		}
	});
var $author$project$View$Scene$Ground$survey = function (site) {
	return $elm$core$Array$fromList(
		A2(
			$elm$core$List$map,
			function (t) {
				var _v0 = t.e8;
				switch (_v0) {
					case 2:
						return $author$project$View$Scene$Ground$bedOf(t);
					case 1:
						return 0.45;
					default:
						return _Utils_eq(t.cn, $author$project$Domain$Pond$rows - 1) ? (-0.1) : ((0.4 + A2(
							$author$project$View$Scene$Ground$lift,
							site,
							$author$project$View$Scene$Ground$centerOf(t).b)) + (((t.cn < 6) && (site === 1)) ? 0 : (0.12 * $author$project$View$Scene$Palette$hash(t.gN * 5))));
				}
			},
			$author$project$Domain$Pond$allTiles(site)));
};
var $author$project$View$Scene$Ground$terraceHeights = $author$project$View$Scene$Ground$survey(1);
var $author$project$View$Scene$Ground$valleyHeights = $author$project$View$Scene$Ground$survey(0);
var $author$project$View$Scene$Ground$cellHeights = function (site) {
	if (!site) {
		return $author$project$View$Scene$Ground$valleyHeights;
	} else {
		return $author$project$View$Scene$Ground$terraceHeights;
	}
};
var $elm$core$Basics$clamp = F3(
	function (low, high, number) {
		return (_Utils_cmp(number, low) < 0) ? low : ((_Utils_cmp(number, high) > 0) ? high : number);
	});
var $author$project$View$Scene$Ground$outside = F3(
	function (site, x, y) {
		var rise = F3(
			function (from, to, v) {
				var k = A3($elm$core$Basics$clamp, 0, 1, (v - from) / (to - from));
				return (k * k) * (3 - (2 * k));
			});
		return (_Utils_cmp(y, -7) < 0) ? (-0.35) : (((((0.44 + A2($author$project$View$Scene$Ground$lift, site, y)) + (4.2 * A3(rise, 9, 21, y))) + (1.5 * A3(rise, 21, 32, y))) + (1.6 * A3(
			rise,
			14,
			24,
			$elm$core$Basics$abs(x)))) + ((0.12 * $elm$core$Basics$sin(x * 1.3)) * $elm$core$Basics$cos(y * 0.9)));
	});
var $author$project$View$Scene$Ground$height = F3(
	function (site, x, y) {
		var mix = F3(
			function (a, b, k) {
				return a + ((b - a) * k);
			});
		var ease = function (k) {
			return (k * k) * (3 - (2 * k));
		};
		var at = F2(
			function (cx, cy) {
				return ((cx < 0) || ((cy < 0) || ((_Utils_cmp(cx, $author$project$Domain$Pond$cols) > -1) || (_Utils_cmp(cy, $author$project$Domain$Pond$rows) > -1)))) ? A3($author$project$View$Scene$Ground$outside, site, cx - 11.5, 7.5 - cy) : A2(
					$elm$core$Maybe$withDefault,
					0,
					A2(
						$elm$core$Array$get,
						(cy * $author$project$Domain$Pond$cols) + cx,
						$author$project$View$Scene$Ground$cellHeights(site)));
			});
		var _v0 = _Utils_Tuple2(x + 11.5, 7.5 - y);
		var gx = _v0.a;
		var gy = _v0.b;
		var _v1 = _Utils_Tuple2(
			$elm$core$Basics$floor(gx),
			$elm$core$Basics$floor(gy));
		var ix = _v1.a;
		var iy = _v1.b;
		var _v2 = _Utils_Tuple2(
			ease(gx - ix),
			ease(gy - iy));
		var kx = _v2.a;
		var ky = _v2.b;
		return A3(
			mix,
			A3(
				mix,
				A2(at, ix, iy),
				A2(at, ix + 1, iy),
				kx),
			A3(
				mix,
				A2(at, ix, iy + 1),
				A2(at, ix + 1, iy + 1),
				kx),
			ky);
	});
var $author$project$View$Scene$Models$planted = F3(
	function (site, x, y) {
		return A3(
			$author$project$View$Scene$Shape$move,
			x,
			y,
			A3($author$project$View$Scene$Ground$height, site, x, y));
	});
var $author$project$View$Scene$Shape$tilt = function (a) {
	var _v0 = _Utils_Tuple2(
		$elm$core$Basics$cos(a),
		$elm$core$Basics$sin(a));
	var c = _v0.a;
	var s = _v0.b;
	return $author$project$View$Scene$Shape$mapVertices(
		function (p) {
			return _Utils_update(
				p,
				{V: (p.V * c) + (p.at * s), at: (p.at * c) - (p.V * s), cm: (p.cm * c) + (p.Z * s), Z: (p.Z * c) - (p.cm * s)});
		});
};
var $author$project$View$Scene$Shape$turn = function (a) {
	var _v0 = _Utils_Tuple2(
		$elm$core$Basics$cos(a),
		$elm$core$Basics$sin(a));
	var c = _v0.a;
	var s = _v0.b;
	return $author$project$View$Scene$Shape$mapVertices(
		function (p) {
			return _Utils_update(
				p,
				{V: (p.V * c) - (p.as * s), as: (p.V * s) + (p.as * c), cm: (p.cm * c) - (p.cn * s), cn: (p.cm * s) + (p.cn * c)});
		});
};
var $author$project$View$Scene$Shape$stick = F5(
	function (sides, paint, _v0, _v1, _v2) {
		var r0 = _v0.a;
		var r1 = _v0.b;
		var x0 = _v1.a;
		var y0 = _v1.b;
		var z0 = _v1.c;
		var x1 = _v2.a;
		var y1 = _v2.b;
		var z1 = _v2.c;
		var _v3 = _Utils_Tuple3(x1 - x0, y1 - y0, z1 - z0);
		var dx = _v3.a;
		var dy = _v3.b;
		var dz = _v3.c;
		var flat = $elm$core$Basics$sqrt((dx * dx) + (dy * dy));
		var len = $elm$core$Basics$sqrt(((dx * dx) + (dy * dy)) + (dz * dz));
		return A4(
			$author$project$View$Scene$Shape$move,
			x0,
			y0,
			z0,
			A2(
				$author$project$View$Scene$Shape$turn,
				A2($elm$core$Basics$atan2, dy, dx),
				A2(
					$author$project$View$Scene$Shape$tilt,
					A2($elm$core$Basics$atan2, flat, dz),
					A3(
						$author$project$View$Scene$Shape$lathe,
						sides,
						paint,
						_List_fromArray(
							[
								_Utils_Tuple3(0, 0, 0.1),
								_Utils_Tuple3(r0, 0, 0.2),
								_Utils_Tuple3(r1, len, 0.8),
								_Utils_Tuple3(0, len, 0.9)
							])))));
	});
var $author$project$View$Scene$Shape$stretch = F3(
	function (sx, sy, sz) {
		return $author$project$View$Scene$Shape$mapVertices(
			function (p) {
				var _v0 = _Utils_Tuple3(p.V / sx, p.as / sy, p.at / sz);
				var nx = _v0.a;
				var ny = _v0.b;
				var nz = _v0.c;
				var len = A2(
					$elm$core$Basics$max,
					1.0e-6,
					$elm$core$Basics$sqrt(((nx * nx) + (ny * ny)) + (nz * nz)));
				return _Utils_update(
					p,
					{V: nx / len, as: ny / len, at: nz / len, cm: p.cm * sx, cn: p.cn * sy, Z: p.Z * sz});
			});
	});
var $ianmackenzie$elm_geometry$Geometry$Types$Point3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Point3d$meters = F3(
	function (x, y, z) {
		return {cm: x, cn: y, Z: z};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyMesh = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$KeepBackFaces = 0;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$MeshWithNormalsAndUvs = F4(
	function (a, b, c, d) {
		return {$: 6, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$linear_algebra$Math$Vector3$fromRecord = _MJS_v3fromRecord;
var $ianmackenzie$elm_geometry$Point3d$unwrap = function (_v0) {
	var pointCoordinates = _v0;
	return pointCoordinates;
};
var $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3 = function (point) {
	return $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
		$ianmackenzie$elm_geometry$Point3d$unwrap(point));
};
var $ianmackenzie$elm_geometry$Vector3d$unwrap = function (_v0) {
	var givenComponents = _v0;
	return givenComponents;
};
var $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Vector3d$toVec3 = function (vector) {
	return $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
		$ianmackenzie$elm_geometry$Vector3d$unwrap(vector));
};
var $elm_explorations$linear_algebra$Math$Vector2$vec2 = _MJS_v2;
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$collectSmoothTextured = F2(
	function (_v0, accumulated) {
		var position = _v0.iv;
		var normal = _v0.$8;
		var uv = _v0.iU;
		var _v1 = uv;
		var u = _v1.a;
		var v = _v1.b;
		return A2(
			$elm$core$List$cons,
			{
				$8: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Vector3d$toVec3(normal),
				iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(position),
				iU: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, u, v)
			},
			accumulated);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$faceIndices = function (_v0) {
	var mesh = _v0;
	return mesh.K;
};
var $elm_explorations$webgl$WebGL$MeshIndexed3 = F3(
	function (a, b, c) {
		return {$: 3, a: a, b: b, c: c};
	});
var $elm_explorations$webgl$WebGL$indexedTriangles = $elm_explorations$webgl$WebGL$MeshIndexed3(
	{fG: 1, fS: 3, gp: 4});
var $elm_explorations$linear_algebra$Math$Vector3$getX = _MJS_v3getX;
var $elm_explorations$linear_algebra$Math$Vector3$getY = _MJS_v3getY;
var $elm_explorations$linear_algebra$Math$Vector3$getZ = _MJS_v3getZ;
var $ianmackenzie$elm_units$Quantity$Quantity = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Geometry$Types$BoundingBox3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$BoundingBox3d$fromExtrema = function (given) {
	var _v0 = given.gj;
	var z2 = _v0;
	var _v1 = given.gm;
	var z1 = _v1;
	var _v2 = given.gi;
	var y2 = _v2;
	var _v3 = given.gl;
	var y1 = _v3;
	var _v4 = given.gh;
	var x2 = _v4;
	var _v5 = given.gk;
	var x1 = _v5;
	return {
		gh: A2($elm$core$Basics$max, x1, x2),
		gi: A2($elm$core$Basics$max, y1, y2),
		gj: A2($elm$core$Basics$max, z1, z2),
		gk: A2($elm$core$Basics$min, x1, x2),
		gl: A2($elm$core$Basics$min, y1, y2),
		gm: A2($elm$core$Basics$min, z1, z2)
	};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBoundsHelp = F7(
	function (minX, maxX, minY, maxY, minZ, maxZ, remaining) {
		vertexBoundsHelp:
		while (true) {
			if (remaining.b) {
				var next = remaining.a;
				var rest = remaining.b;
				var z = $elm_explorations$linear_algebra$Math$Vector3$getZ(next.iv);
				var y = $elm_explorations$linear_algebra$Math$Vector3$getY(next.iv);
				var x = $elm_explorations$linear_algebra$Math$Vector3$getX(next.iv);
				var $temp$minX = A2($elm$core$Basics$min, minX, x),
					$temp$maxX = A2($elm$core$Basics$max, maxX, x),
					$temp$minY = A2($elm$core$Basics$min, minY, y),
					$temp$maxY = A2($elm$core$Basics$max, maxY, y),
					$temp$minZ = A2($elm$core$Basics$min, minZ, z),
					$temp$maxZ = A2($elm$core$Basics$max, maxZ, z),
					$temp$remaining = rest;
				minX = $temp$minX;
				maxX = $temp$maxX;
				minY = $temp$minY;
				maxY = $temp$maxY;
				minZ = $temp$minZ;
				maxZ = $temp$maxZ;
				remaining = $temp$remaining;
				continue vertexBoundsHelp;
			} else {
				return $ianmackenzie$elm_geometry$BoundingBox3d$fromExtrema(
					{gh: maxX, gi: maxY, gj: maxZ, gk: minX, gl: minY, gm: minZ});
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBounds = F2(
	function (first, rest) {
		var z = $elm_explorations$linear_algebra$Math$Vector3$getZ(first.iv);
		var y = $elm_explorations$linear_algebra$Math$Vector3$getY(first.iv);
		var x = $elm_explorations$linear_algebra$Math$Vector3$getX(first.iv);
		return A7($ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBoundsHelp, x, x, y, y, z, z, rest);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$vertices = function (_v0) {
	var mesh = _v0;
	return mesh.aY;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$texturedFaces = function (givenMesh) {
	var collectedVertices = A3(
		$elm$core$Array$foldr,
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$collectSmoothTextured,
		_List_Nil,
		$ianmackenzie$elm_triangular_mesh$TriangularMesh$vertices(givenMesh));
	if (!collectedVertices.b) {
		return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyMesh;
	} else {
		var first = collectedVertices.a;
		var rest = collectedVertices.b;
		var webGLMesh = A2(
			$elm_explorations$webgl$WebGL$indexedTriangles,
			collectedVertices,
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$faceIndices(givenMesh));
		var bounds = A2($ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBounds, first, rest);
		return A4($ianmackenzie$elm_3d_scene$Scene3d$Types$MeshWithNormalsAndUvs, bounds, givenMesh, webGLMesh, 0);
	}
};
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$TriangularMesh = $elm$core$Basics$identity;
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$triangles = function (faceVertices_) {
	return {
		K: A2(
			$elm$core$List$map,
			function (i) {
				return _Utils_Tuple3(3 * i, (3 * i) + 1, (3 * i) + 2);
			},
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(faceVertices_) - 1)),
		aY: $elm$core$Array$fromList(
			$elm$core$List$concat(
				A2(
					$elm$core$List$map,
					function (_v0) {
						var v1 = _v0.a;
						var v2 = _v0.b;
						var v3 = _v0.c;
						return _List_fromArray(
							[v1, v2, v3]);
					},
					faceVertices_)))
	};
};
var $ianmackenzie$elm_geometry$Geometry$Types$Vector3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Vector3d$unitless = F3(
	function (x, y, z) {
		return {cm: x, cn: y, Z: z};
	});
var $author$project$View$Scene$Shape$mesh = function (shape) {
	var vertex = function (p) {
		return {
			$8: A3($ianmackenzie$elm_geometry$Vector3d$unitless, p.V, p.as, p.at),
			iv: A3($ianmackenzie$elm_geometry$Point3d$meters, p.cm, p.cn, p.Z),
			iU: _Utils_Tuple2(p.c_, p.c0)
		};
	};
	return $ianmackenzie$elm_3d_scene$Scene3d$Mesh$texturedFaces(
		$ianmackenzie$elm_triangular_mesh$TriangularMesh$triangles(
			A2(
				$elm$core$List$map,
				function (_v0) {
					var a = _v0.a;
					var b = _v0.b;
					var c = _v0.c;
					return _Utils_Tuple3(
						vertex(a),
						vertex(b),
						vertex(c));
				},
				shape)));
};
var $author$project$View$Scene$Models$unshaded = function (parts) {
	return {
		ft: $author$project$View$Scene$Shape$mesh(
			$elm$core$List$concat(parts)),
		iC: $elm$core$Maybe$Nothing
	};
};
var $author$project$View$Scene$Models$damFlowers = function (site) {
	return $author$project$View$Scene$Models$unshaded(
		A2(
			$elm$core$List$map,
			function (k) {
				var h = 0.24 + (0.1 * $author$project$View$Scene$Palette$hash(k * 3));
				var _v0 = _Utils_Tuple2(
					(-12) + (24 * $author$project$View$Scene$Palette$hash((k * 7) + 3)),
					(-7.05) - (0.75 * $author$project$View$Scene$Palette$hash((k * 11) + 8)));
				var x = _v0.a;
				var y = _v0.b;
				return A4(
					$author$project$View$Scene$Models$planted,
					site,
					x,
					y,
					_Utils_ap(
						A5(
							$author$project$View$Scene$Shape$stick,
							3,
							5,
							_Utils_Tuple2(0.012, 0.01),
							_Utils_Tuple3(0, 0, 0),
							_Utils_Tuple3(0, 0, h)),
						A4(
							$author$project$View$Scene$Shape$move,
							0,
							0,
							h,
							A4(
								$author$project$View$Scene$Shape$stretch,
								0.095,
								0.095,
								0.05,
								A3($author$project$View$Scene$Shape$ball, 6, 3, 39)))));
			},
			A2($elm$core$List$range, 0, 90)));
};
var $elm$core$List$sum = function (numbers) {
	return A3($elm$core$List$foldl, $elm$core$Basics$add, 0, numbers);
};
var $author$project$Domain$Pond$waterCells = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Pond$chartOf,
	function ($) {
		return $.fi;
	});
var $author$project$Domain$Pond$cellOf = function (_v0) {
	var site = _v0.a;
	var k = _v0.b;
	return A2(
		$author$project$Domain$Pond$Cell,
		site,
		A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Array$get,
				k,
				$author$project$Domain$Pond$chartOf(site).d1)));
};
var $elm$core$Basics$always = F2(
	function (a, _v0) {
		return a;
	});
var $author$project$Domain$Pond$firstTile = A4(
	$author$project$Domain$Pond$makeTile,
	0,
	$elm$core$Array$empty,
	$elm$core$Basics$always($elm$core$Maybe$Nothing),
	0);
var $author$project$Domain$Pond$tileAt = function (_v0) {
	var site = _v0.a;
	var i = _v0.b;
	return A2(
		$elm$core$Maybe$withDefault,
		$author$project$Domain$Pond$firstTile,
		A2(
			$elm$core$Array$get,
			i,
			$author$project$Domain$Pond$chartOf(site).d$));
};
var $author$project$Domain$Pond$waterTile = A2($elm$core$Basics$composeR, $author$project$Domain$Pond$cellOf, $author$project$Domain$Pond$tileAt);
var $author$project$View$PondScene$heartOf = function (site) {
	var centers = A2(
		$elm$core$List$map,
		A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, $author$project$View$Scene$Ground$centerOf),
		$author$project$Domain$Pond$waterCells(site));
	var n = $elm$core$List$length(centers);
	return {
		cm: $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Tuple$first, centers)) / n,
		cn: $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Tuple$second, centers)) / n
	};
};
var $author$project$View$Scene$Shape$box = F2(
	function (paint, _v0) {
		var w = _v0.a;
		var d = _v0.b;
		var h = _v0.c;
		var u = $author$project$View$Scene$Palette$column(paint);
		var face = F2(
			function (_v6, corners) {
				var nx = _v6.a;
				var ny = _v6.b;
				var nz = _v6.c;
				var vertex = function (_v5) {
					var x = _v5.a;
					var y = _v5.b;
					var z = _v5.c;
					return {V: nx, as: ny, at: nz, c_: u, c0: 0.15 + (0.8 * z), cm: (x * w) / 2, cn: (y * d) / 2, Z: z * h};
				};
				var _v1 = A2($elm$core$List$map, vertex, corners);
				if ((((_v1.b && _v1.b.b) && _v1.b.b.b) && _v1.b.b.b.b) && (!_v1.b.b.b.b.b)) {
					var a = _v1.a;
					var _v2 = _v1.b;
					var b = _v2.a;
					var _v3 = _v2.b;
					var c = _v3.a;
					var _v4 = _v3.b;
					var e = _v4.a;
					return _List_fromArray(
						[
							_Utils_Tuple3(a, b, c),
							_Utils_Tuple3(a, c, e)
						]);
				} else {
					return _List_Nil;
				}
			});
		return $elm$core$List$concat(
			_List_fromArray(
				[
					A2(
					face,
					_Utils_Tuple3(0, 0, 1),
					_List_fromArray(
						[
							_Utils_Tuple3(-1, -1, 1),
							_Utils_Tuple3(1, -1, 1),
							_Utils_Tuple3(1, 1, 1),
							_Utils_Tuple3(-1, 1, 1)
						])),
					A2(
					face,
					_Utils_Tuple3(0, 0, -1),
					_List_fromArray(
						[
							_Utils_Tuple3(-1, 1, 0),
							_Utils_Tuple3(1, 1, 0),
							_Utils_Tuple3(1, -1, 0),
							_Utils_Tuple3(-1, -1, 0)
						])),
					A2(
					face,
					_Utils_Tuple3(0, -1, 0),
					_List_fromArray(
						[
							_Utils_Tuple3(-1, -1, 0),
							_Utils_Tuple3(1, -1, 0),
							_Utils_Tuple3(1, -1, 1),
							_Utils_Tuple3(-1, -1, 1)
						])),
					A2(
					face,
					_Utils_Tuple3(0, 1, 0),
					_List_fromArray(
						[
							_Utils_Tuple3(1, 1, 0),
							_Utils_Tuple3(-1, 1, 0),
							_Utils_Tuple3(-1, 1, 1),
							_Utils_Tuple3(1, 1, 1)
						])),
					A2(
					face,
					_Utils_Tuple3(1, 0, 0),
					_List_fromArray(
						[
							_Utils_Tuple3(1, -1, 0),
							_Utils_Tuple3(1, 1, 0),
							_Utils_Tuple3(1, 1, 1),
							_Utils_Tuple3(1, -1, 1)
						])),
					A2(
					face,
					_Utils_Tuple3(-1, 0, 0),
					_List_fromArray(
						[
							_Utils_Tuple3(-1, 1, 0),
							_Utils_Tuple3(-1, -1, 0),
							_Utils_Tuple3(-1, -1, 1),
							_Utils_Tuple3(-1, 1, 1)
						]))
				]));
	});
var $author$project$View$Scene$Models$damWorks = function () {
	var posts = A2(
		$elm$core$List$map,
		$elm$core$Basics$toFloat,
		A2(
			$elm$core$List$filter,
			function (i) {
				return $elm$core$Basics$abs(i - 2.6) > 1;
			},
			A2($elm$core$List$range, -11, 11)));
	var crest = 0.45;
	return $elm$core$List$concat(
		_List_fromArray(
			[
				A4(
				$author$project$View$Scene$Shape$move,
				2.6,
				-6.05,
				0.1,
				A2(
					$author$project$View$Scene$Shape$box,
					8,
					_Utils_Tuple3(0.75, 0.55, 0.75))),
				A4(
				$author$project$View$Scene$Shape$move,
				2.6,
				-6.05,
				0.85,
				A2(
					$author$project$View$Scene$Shape$box,
					33,
					_Utils_Tuple3(0.12, 0.12, 0.4))),
				A4(
				$author$project$View$Scene$Shape$move,
				2.6,
				-6.05,
				1.24,
				A3(
					$author$project$View$Scene$Shape$lathe,
					10,
					35,
					_List_fromArray(
						[
							_Utils_Tuple3(0.15, -0.02, 0.2),
							_Utils_Tuple3(0.18, 0, 0.8),
							_Utils_Tuple3(0.15, 0.02, 0.6)
						]))),
				A2(
				$elm$core$List$concatMap,
				function (k) {
					return A4(
						$author$project$View$Scene$Shape$move,
						2.6,
						(-5.75) + (0.3 * k),
						0.22 - (0.2 * k),
						A2(
							$author$project$View$Scene$Shape$box,
							8,
							_Utils_Tuple3(0.6, 0.3, 0.12)));
				},
				A2($elm$core$List$range, 0, 3)),
				A2(
				$elm$core$List$concatMap,
				function (x) {
					return A5(
						$author$project$View$Scene$Shape$stick,
						5,
						9,
						_Utils_Tuple2(0.035, 0.03),
						_Utils_Tuple3(x, -7.05, crest - 0.35),
						_Utils_Tuple3(x, -7.05, crest + 0.22));
				},
				posts)
			]));
}();
var $author$project$View$Scene$Models$roof = A4(
	$author$project$View$Scene$Shape$stretch,
	1.55,
	1.12,
	1,
	A2(
		$author$project$View$Scene$Shape$turn,
		$elm$core$Basics$pi / 4,
		A3(
			$author$project$View$Scene$Shape$lathe,
			4,
			11,
			_List_fromArray(
				[
					_Utils_Tuple3(0, 0.72, 0),
					_Utils_Tuple3(1.1, 0.74, 0.15),
					_Utils_Tuple3(1.06, 0.88, 0.4),
					_Utils_Tuple3(0.52, 1.5, 0.85),
					_Utils_Tuple3(0.3, 1.62, 1),
					_Utils_Tuple3(0, 1.64, 1)
				]))));
var $author$project$View$Scene$Models$hut = A2(
	$author$project$View$Scene$Shape$turn,
	0.12,
	$elm$core$List$concat(
		_List_fromArray(
			[
				A2(
				$author$project$View$Scene$Shape$box,
				12,
				_Utils_Tuple3(1.9, 1.3, 0.85)),
				A2(
				$author$project$View$Scene$Shape$box,
				10,
				_Utils_Tuple3(2.0, 1.4, 0.12)),
				A4(
				$author$project$View$Scene$Shape$move,
				0.35,
				-0.66,
				0,
				A2(
					$author$project$View$Scene$Shape$box,
					10,
					_Utils_Tuple3(0.42, 0.06, 0.66))),
				A4(
				$author$project$View$Scene$Shape$move,
				-0.45,
				-0.66,
				0.35,
				A2(
					$author$project$View$Scene$Shape$box,
					9,
					_Utils_Tuple3(0.45, 0.05, 0.3))),
				A2(
				$elm$core$List$concatMap,
				function (x) {
					return A4(
						$author$project$View$Scene$Shape$move,
						x,
						-0.64,
						0,
						A2(
							$author$project$View$Scene$Shape$box,
							10,
							_Utils_Tuple3(0.09, 0.09, 0.86)));
				},
				_List_fromArray(
					[-0.93, -0.05, 0.93])),
				$author$project$View$Scene$Models$roof,
				A5(
				$author$project$View$Scene$Shape$stick,
				7,
				10,
				_Utils_Tuple2(0.07, 0.07),
				_Utils_Tuple3(-0.85, 0, 1.62),
				_Utils_Tuple3(0.85, 0, 1.62))
			])));
var $author$project$View$Scene$Models$hutSpot = function (site) {
	if (!site) {
		return {cm: -9.6, cn: 9.3};
	} else {
		return {cm: -7, cn: 0.2};
	}
};
var $author$project$View$Scene$Models$both = function (part) {
	return _Utils_ap(
		part(1),
		part(-1));
};
var $author$project$View$Scene$Models$pier = A4(
	$author$project$View$Scene$Shape$move,
	-11.7,
	1.2,
	0.05,
	A2(
		$author$project$View$Scene$Shape$turn,
		0.25,
		$elm$core$List$concat(
			_List_fromArray(
				[
					A2(
					$elm$core$List$concatMap,
					function (k) {
						return A4(
							$author$project$View$Scene$Shape$move,
							0.24 * k,
							0.02 * $author$project$View$Scene$Palette$hash(k),
							0.3,
							A2(
								$author$project$View$Scene$Shape$box,
								9,
								_Utils_Tuple3(0.21, 0.72, 0.05)));
					},
					A2($elm$core$List$range, 0, 8)),
					A2(
					$elm$core$List$concatMap,
					function (x) {
						return $author$project$View$Scene$Models$both(
							function (s) {
								return A5(
									$author$project$View$Scene$Shape$stick,
									6,
									10,
									_Utils_Tuple2(0.05, 0.05),
									_Utils_Tuple3(x, 0.32 * s, -0.9),
									_Utils_Tuple3(x, 0.32 * s, 0.52));
							});
					},
					_List_fromArray(
						[0.1, 0.95, 1.85]))
				]))));
var $author$project$Domain$Pond$water = function (cell) {
	return $author$project$Domain$Pond$tileAt(cell).fh;
};
var $author$project$View$Scene$Models$isWaterAt = F3(
	function (site, x, y) {
		return !_Utils_eq(
			$elm$core$Maybe$Nothing,
			A2(
				$elm$core$Maybe$andThen,
				$author$project$Domain$Pond$water,
				A3($author$project$Domain$Pond$cellAt, site, x, y)));
	});
var $author$project$View$Scene$Models$nearWater = F2(
	function (site, t) {
		return A2(
			$elm$core$List$any,
			function (_v0) {
				var dx = _v0.a;
				var dy = _v0.b;
				return A3($author$project$View$Scene$Models$isWaterAt, site, t.cm + dx, t.cn + dy);
			},
			_List_fromArray(
				[
					_Utils_Tuple2(1, 0),
					_Utils_Tuple2(-1, 0),
					_Utils_Tuple2(0, 1),
					_Utils_Tuple2(0, -1),
					_Utils_Tuple2(1, 1),
					_Utils_Tuple2(-1, 1),
					_Utils_Tuple2(1, -1),
					_Utils_Tuple2(-1, -1)
				]));
	});
var $author$project$View$Scene$Models$reeds = function (site) {
	return A2(
		$elm$core$List$concatMap,
		function (t) {
			var _v0 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v0.a;
			var y = _v0.b;
			return A2(
				$elm$core$List$map,
				function (k) {
					var r = function (salt) {
						return $author$project$View$Scene$Palette$hash(((t.gN * 61) + (k * 5)) + salt);
					};
					var lean = 0.25 * (r(2) - 0.5);
					var h = 0.45 + (0.4 * r(1));
					return A4(
						$author$project$View$Scene$Models$planted,
						site,
						x + (0.7 * (r(3) - 0.5)),
						y + (0.7 * (r(4) - 0.5)),
						_Utils_ap(
							A5(
								$author$project$View$Scene$Shape$stick,
								3,
								6,
								_Utils_Tuple2(0.028, 0.012),
								_Utils_Tuple3(0, 0, -0.05),
								_Utils_Tuple3(lean, 0, h)),
							_Utils_ap(
								A5(
									$author$project$View$Scene$Shape$stick,
									3,
									6,
									_Utils_Tuple2(0.03, 0.006),
									_Utils_Tuple3(0, 0, 0),
									_Utils_Tuple3((-lean) - 0.12, 0.05, h * 0.75)),
								(k === 1) ? A5(
									$author$project$View$Scene$Shape$stick,
									5,
									7,
									_Utils_Tuple2(0.04, 0.04),
									_Utils_Tuple3(lean * 0.9, 0, h * 0.9),
									_Utils_Tuple3(lean * 1.1, 0, h * 1.2)) : _List_Nil)));
				},
				A2($elm$core$List$range, 1, 5));
		},
		A2(
			$elm$core$List$filter,
			function (t) {
				return (!t.e8) && (A2($author$project$View$Scene$Models$nearWater, site, t) && ((t.cn < 13) && ($author$project$View$Scene$Palette$hash(t.gN * 43) < 0.6)));
			},
			$author$project$Domain$Pond$allTiles(site)));
};
var $author$project$View$Scene$Models$rocks = function (site) {
	return A2(
		$elm$core$List$concatMap,
		function (t) {
			var _v0 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v0.a;
			var y = _v0.b;
			return _List_fromArray(
				[
					A4(
					$author$project$View$Scene$Models$planted,
					site,
					(x + (0.3 * $author$project$View$Scene$Palette$hash(t.gN * 3))) - 0.1,
					y - 0.1,
					A2(
						$author$project$View$Scene$Shape$turn,
						$author$project$View$Scene$Palette$hash(t.gN) * 3,
						A4(
							$author$project$View$Scene$Shape$stretch,
							0.24,
							0.18,
							0.15,
							A3($author$project$View$Scene$Shape$ball, 6, 4, 8)))),
					A4(
					$author$project$View$Scene$Models$planted,
					site,
					x - 0.25,
					y + (0.25 * $author$project$View$Scene$Palette$hash(t.gN * 9)),
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.13,
						0.12,
						0.1,
						A3($author$project$View$Scene$Shape$ball, 6, 4, 8)))
				]);
		},
		A2(
			$elm$core$List$filter,
			function (t) {
				return (!t.e8) && (A2($author$project$View$Scene$Models$nearWater, site, t) && ((t.cn < 13) && ($author$project$View$Scene$Palette$hash(t.gN * 47) > 0.66)));
			},
			$author$project$Domain$Pond$allTiles(site)));
};
var $author$project$View$Scene$Models$alwaysThere = function (site) {
	return $elm$core$List$concat(
		_List_fromArray(
			[
				$elm$core$List$concat(
				$author$project$View$Scene$Models$reeds(site)),
				$elm$core$List$concat(
				$author$project$View$Scene$Models$rocks(site)),
				(!site) ? $author$project$View$Scene$Models$pier : _List_Nil,
				$author$project$View$Scene$Models$damWorks,
				A4(
				$author$project$View$Scene$Models$planted,
				site,
				$author$project$View$Scene$Models$hutSpot(site).cm,
				$author$project$View$Scene$Models$hutSpot(site).cn,
				$author$project$View$Scene$Models$hut)
			]));
};
var $author$project$View$Scene$Models$buildingShadows = function (site) {
	return $elm$core$List$concat(
		_List_fromArray(
			[
				A4(
				$author$project$View$Scene$Models$planted,
				site,
				$author$project$View$Scene$Models$hutSpot(site).cm,
				$author$project$View$Scene$Models$hutSpot(site).cn,
				A2(
					$author$project$View$Scene$Shape$turn,
					0.12,
					A2(
						$author$project$View$Scene$Shape$box,
						12,
						_Utils_Tuple3(1.9, 1.3, 0.8)))),
				A4(
				$author$project$View$Scene$Models$planted,
				site,
				$author$project$View$Scene$Models$hutSpot(site).cm,
				$author$project$View$Scene$Models$hutSpot(site).cn,
				A2(
					$author$project$View$Scene$Shape$turn,
					0.12,
					A4(
						$author$project$View$Scene$Shape$stretch,
						1.55,
						1.12,
						1,
						A2(
							$author$project$View$Scene$Shape$turn,
							$elm$core$Basics$pi / 4,
							A3(
								$author$project$View$Scene$Shape$lathe,
								4,
								11,
								_List_fromArray(
									[
										_Utils_Tuple3(0, 0.82, 0),
										_Utils_Tuple3(1.05, 0.83, 0),
										_Utils_Tuple3(0, 1.6, 0)
									])))))),
				A4(
				$author$project$View$Scene$Shape$move,
				2.6,
				-6.05,
				0.1,
				A2(
					$author$project$View$Scene$Shape$box,
					8,
					_Utils_Tuple3(0.75, 0.55, 1.1)))
			]));
};
var $author$project$View$Scene$Shape$grow = function (s) {
	return A3($author$project$View$Scene$Shape$stretch, s, s, s);
};
var $author$project$View$Scene$Models$bush = F2(
	function (paint, size) {
		return A2(
			$author$project$View$Scene$Shape$grow,
			size,
			_Utils_ap(
				A4(
					$author$project$View$Scene$Shape$move,
					0,
					0,
					0.2,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.42,
						0.36,
						0.32,
						A3($author$project$View$Scene$Shape$ball, 7, 4, paint))),
				A4(
					$author$project$View$Scene$Shape$move,
					0.3,
					-0.08,
					0.14,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.28,
						0.28,
						0.24,
						A3($author$project$View$Scene$Shape$ball, 7, 4, paint)))));
	});
var $author$project$View$Scene$Ground$bands = function (site) {
	if (!site) {
		return _List_Nil;
	} else {
		return _List_fromArray(
			[
				_Utils_Tuple2(3.6, 5.45),
				_Utils_Tuple2(6.6, 8.45)
			]);
	}
};
var $author$project$View$Scene$Ground$inPaddy = F3(
	function (site, x, y) {
		return ($elm$core$Basics$abs(x) < 13) && A2(
			$elm$core$List$any,
			function (_v0) {
				var from = _v0.a;
				var to = _v0.b;
				return (_Utils_cmp(y, from - 0.9) > 0) && (_Utils_cmp(y, to + 0.2) < 0);
			},
			$author$project$View$Scene$Ground$bands(site));
	});
var $author$project$View$Scene$Models$inPaddyTile = F2(
	function (site, t) {
		return function (_v0) {
			var x = _v0.a;
			var y = _v0.b;
			return A3($author$project$View$Scene$Ground$inPaddy, site, x, y);
		}(
			$author$project$View$Scene$Ground$centerOf(t));
	});
var $author$project$View$Scene$Models$nearHut = F2(
	function (site, t) {
		var spot = $author$project$View$Scene$Models$hutSpot(site);
		var _v0 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v0.a;
		var y = _v0.b;
		return (!(!site)) && (($elm$core$Basics$abs(x - spot.cm) < 1.6) && ($elm$core$Basics$abs(y - spot.cn) < 1.3));
	});
var $author$project$View$Scene$Models$bushes = function (site) {
	return A2(
		$elm$core$List$map,
		function (t) {
			var _v0 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v0.a;
			var y = _v0.b;
			return A4(
				$author$project$View$Scene$Models$planted,
				site,
				x,
				y,
				A2(
					$author$project$View$Scene$Models$bush,
					(!A2($elm$core$Basics$modBy, 2, t.gN)) ? 0 : 1,
					0.7 + (0.4 * $author$project$View$Scene$Palette$hash(t.gN * 67))));
		},
		A2(
			$elm$core$List$filter,
			function (t) {
				return (!t.e8) && ((t.cn < 13) && (($author$project$View$Scene$Palette$hash(t.gN * 59) < 0.35) && ((!A2($author$project$View$Scene$Models$inPaddyTile, site, t)) && ((!A2($author$project$View$Scene$Models$nearHut, site, t)) && (!((t.cm < 3) && ($elm$core$Basics$abs(t.cn - 6) < 3)))))));
			},
			$author$project$Domain$Pond$allTiles(site)));
};
var $author$project$View$Scene$Shape$blade = F3(
	function (paint, w, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		var z = _v0.c;
		var at = F4(
			function (px, py, pz, v) {
				return {
					V: 0,
					as: -0.45,
					at: 0.89,
					c_: $author$project$View$Scene$Palette$column(paint),
					c0: v,
					cm: px,
					cn: py,
					Z: pz
				};
			});
		return _List_fromArray(
			[
				_Utils_Tuple3(
				A4(at, -w, 0, 0, 0.1),
				A4(at, w, 0, 0, 0.1),
				A4(at, x, y, z, 1))
			]);
	});
var $elm$core$Basics$round = _Basics_round;
var $author$project$View$Scene$Models$grass = function (site) {
	return A2(
		$elm$core$List$concatMap,
		function (k) {
			var r = function (salt) {
				return $author$project$View$Scene$Palette$hash((k * 13) + salt);
			};
			var h = 0.16 + (0.16 * r(3));
			var _v0 = _Utils_Tuple2(
				(-21) + (42 * r(1)),
				(-8.3) + (18 * r(2)));
			var x = _v0.a;
			var y = _v0.b;
			var clear = (!A3($author$project$View$Scene$Ground$inPaddy, site, x, y)) && function () {
				var _v1 = A3(
					$author$project$Domain$Pond$cellAt,
					site,
					$elm$core$Basics$round(x + 11.5),
					$elm$core$Basics$round(7.5 - y));
				if (!_v1.$) {
					var cell = _v1.a;
					return ($author$project$Domain$Pond$tileAt(cell).e8 !== 2) && (!((_Utils_cmp(y, -5.9) < 0) && (_Utils_cmp(y, -7.05) > 0)));
				} else {
					return (_Utils_cmp(y, -5.9) > 0) || (_Utils_cmp(y, -7.05) < 0);
				}
			}();
			return clear ? A4(
				$author$project$View$Scene$Models$planted,
				site,
				x,
				y,
				$elm$core$List$concat(
					_List_fromArray(
						[
							A3(
							$author$project$View$Scene$Shape$blade,
							5,
							0.035,
							_Utils_Tuple3(-0.12, 0, h * 0.8)),
							A3(
							$author$project$View$Scene$Shape$blade,
							5,
							0.035,
							_Utils_Tuple3(0.02, 0.03, h)),
							A3(
							$author$project$View$Scene$Shape$blade,
							5,
							0.035,
							_Utils_Tuple3(0.13, 0, h * 0.7))
						]))) : _List_Nil;
		},
		A2($elm$core$List$range, 1, 1800));
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Shadow = F3(
	function (a, b, c) {
		return {$: 1, a: a, b: b, c: c};
	});
var $ianmackenzie$elm_geometry$Vector3d$cross = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return {cm: (v1.cn * v2.Z) - (v1.Z * v2.cn), cn: (v1.Z * v2.cm) - (v1.cm * v2.Z), Z: (v1.cm * v2.cn) - (v1.cn * v2.cm)};
	});
var $ianmackenzie$elm_geometry$Vector3d$from = F2(
	function (_v0, _v1) {
		var p1 = _v0;
		var p2 = _v1;
		return {cm: p2.cm - p1.cm, cn: p2.cn - p1.cn, Z: p2.Z - p1.Z};
	});
var $ianmackenzie$elm_units$Quantity$float = function (value) {
	return value;
};
var $ianmackenzie$elm_geometry$Vector3d$zero = {cm: 0, cn: 0, Z: 0};
var $ianmackenzie$elm_geometry$Vector3d$scaleTo = F2(
	function (_v0, _v1) {
		var q = _v0;
		var v = _v1;
		var largestComponent = A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cm),
			A2(
				$elm$core$Basics$max,
				$elm$core$Basics$abs(v.cn),
				$elm$core$Basics$abs(v.Z)));
		if (!largestComponent) {
			return $ianmackenzie$elm_geometry$Vector3d$zero;
		} else {
			var scaledZ = v.Z / largestComponent;
			var scaledY = v.cn / largestComponent;
			var scaledX = v.cm / largestComponent;
			var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
			return {cm: (q * scaledX) / scaledLength, cn: (q * scaledY) / scaledLength, Z: (q * scaledZ) / scaledLength};
		}
	});
var $ianmackenzie$elm_geometry$Vector3d$normalize = $ianmackenzie$elm_geometry$Vector3d$scaleTo(
	$ianmackenzie$elm_units$Quantity$float(1));
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangleNormal = F3(
	function (p1, p2, p3) {
		var v2 = A2($ianmackenzie$elm_geometry$Vector3d$from, p2, p3);
		var v1 = A2($ianmackenzie$elm_geometry$Vector3d$from, p1, p2);
		return $ianmackenzie$elm_geometry$Vector3d$normalize(
			A2($ianmackenzie$elm_geometry$Vector3d$cross, v2, v1));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$collectShadowVertices = F3(
	function (getPosition, _v0, accumulated) {
		var mv1 = _v0.a;
		var mv2 = _v0.b;
		var mv3 = _v0.c;
		var p3 = getPosition(mv3);
		var p2 = getPosition(mv2);
		var p1 = getPosition(mv1);
		var faceNormal = $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Vector3d$toVec3(
			A3($ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangleNormal, p1, p2, p3));
		var sv1 = {
			$8: faceNormal,
			iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p1)
		};
		var sv2 = {
			$8: faceNormal,
			iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p2)
		};
		var sv3 = {
			$8: faceNormal,
			iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p3)
		};
		return A2(
			$elm$core$List$cons,
			sv1,
			A2(
				$elm$core$List$cons,
				sv2,
				A2($elm$core$List$cons, sv3, accumulated)));
	});
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $elm$core$Maybe$map3 = F4(
	function (func, ma, mb, mc) {
		if (ma.$ === 1) {
			return $elm$core$Maybe$Nothing;
		} else {
			var a = ma.a;
			if (mb.$ === 1) {
				return $elm$core$Maybe$Nothing;
			} else {
				var b = mb.a;
				if (mc.$ === 1) {
					return $elm$core$Maybe$Nothing;
				} else {
					var c = mc.a;
					return $elm$core$Maybe$Just(
						A3(func, a, b, c));
				}
			}
		}
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$vertex = F2(
	function (index, mesh) {
		return A2(
			$elm$core$Array$get,
			index,
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$vertices(mesh));
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$faceVertices = function (mesh) {
	var toFace = function (_v0) {
		var i = _v0.a;
		var j = _v0.b;
		var k = _v0.c;
		return A4(
			$elm$core$Maybe$map3,
			F3(
				function (firstVertex, secondVertex, thirdVertex) {
					return _Utils_Tuple3(firstVertex, secondVertex, thirdVertex);
				}),
			A2($ianmackenzie$elm_triangular_mesh$TriangularMesh$vertex, i, mesh),
			A2($ianmackenzie$elm_triangular_mesh$TriangularMesh$vertex, j, mesh),
			A2($ianmackenzie$elm_triangular_mesh$TriangularMesh$vertex, k, mesh));
	};
	return A2(
		$elm$core$List$filterMap,
		toFace,
		$ianmackenzie$elm_triangular_mesh$TriangularMesh$faceIndices(mesh));
};
var $elm$core$Basics$composeL = F3(
	function (g, f, x) {
		return g(
			f(x));
	});
var $elm$core$List$all = F2(
	function (isOkay, list) {
		return !A2(
			$elm$core$List$any,
			A2($elm$core$Basics$composeL, $elm$core$Basics$not, isOkay),
			list);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$indexed = F2(
	function (vertices_, faceIndices_) {
		var numVertices = $elm$core$Array$length(vertices_);
		var validIndices = function (_v0) {
			var i = _v0.a;
			var j = _v0.b;
			var k = _v0.c;
			return ((i >= 0) && (_Utils_cmp(i, numVertices) < 0)) && (((j >= 0) && (_Utils_cmp(j, numVertices) < 0)) && ((k >= 0) && (_Utils_cmp(k, numVertices) < 0)));
		};
		return A2($elm$core$List$all, validIndices, faceIndices_) ? {K: faceIndices_, aY: vertices_} : {
			K: A2($elm$core$List$filter, validIndices, faceIndices_),
			aY: vertices_
		};
	});
var $elm$core$List$isEmpty = function (xs) {
	if (!xs.b) {
		return true;
	} else {
		return false;
	}
};
var $ianmackenzie$elm_geometry$Point3d$toMeters = function (_v0) {
	var pointCoordinates = _v0;
	return pointCoordinates;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey = F2(
	function (firstPoint, secondPoint) {
		var p2 = $ianmackenzie$elm_geometry$Point3d$toMeters(secondPoint);
		var p1 = $ianmackenzie$elm_geometry$Point3d$toMeters(firstPoint);
		return _Utils_Tuple2(
			_Utils_Tuple3(p1.cm, p1.cn, p1.Z),
			_Utils_Tuple3(p2.cm, p2.cn, p2.Z));
	});
var $elm$core$Basics$compare = _Utils_compare;
var $elm$core$Dict$get = F2(
	function (targetKey, dict) {
		get:
		while (true) {
			if (dict.$ === -2) {
				return $elm$core$Maybe$Nothing;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var _v1 = A2($elm$core$Basics$compare, targetKey, key);
				switch (_v1) {
					case 0:
						var $temp$targetKey = targetKey,
							$temp$dict = left;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
					case 1:
						return $elm$core$Maybe$Just(value);
					default:
						var $temp$targetKey = targetKey,
							$temp$dict = right;
						targetKey = $temp$targetKey;
						dict = $temp$dict;
						continue get;
				}
			}
		}
	});
var $elm_explorations$linear_algebra$Math$Vector3$vec3 = _MJS_v3;
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$zeroVec3 = A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0, 0, 0);
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdge = F6(
	function (p1, p2, start, end, neighborDict, _v0) {
		var shadowFaceIndices = _v0.a;
		var extraShadowVertices = _v0.b;
		var nextShadowVertexIndex = _v0.c;
		var _v1 = A2(
			$elm$core$Dict$get,
			A2($ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey, p1, p2),
			neighborDict);
		if (!_v1.$) {
			var opposite = _v1.a;
			return _Utils_Tuple3(
				A2(
					$elm$core$List$cons,
					_Utils_Tuple3(start, opposite, end),
					shadowFaceIndices),
				extraShadowVertices,
				nextShadowVertexIndex);
		} else {
			var v2 = {
				$8: $ianmackenzie$elm_3d_scene$Scene3d$Mesh$zeroVec3,
				iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p2)
			};
			var v1 = {
				$8: $ianmackenzie$elm_3d_scene$Scene3d$Mesh$zeroVec3,
				iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p1)
			};
			var b = nextShadowVertexIndex + 1;
			var a = nextShadowVertexIndex;
			return _Utils_Tuple3(
				A2(
					$elm$core$List$cons,
					_Utils_Tuple3(start, a, b),
					A2(
						$elm$core$List$cons,
						_Utils_Tuple3(start, b, end),
						shadowFaceIndices)),
				A2(
					$elm$core$List$cons,
					v2,
					A2($elm$core$List$cons, v1, extraShadowVertices)),
				nextShadowVertexIndex + 2);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdges = F5(
	function (getPosition, neighborDict, meshFaceVertices, nextShadowVertexIndex, state) {
		joinEdges:
		while (true) {
			if (meshFaceVertices.b) {
				var _v1 = meshFaceVertices.a;
				var mv1 = _v1.a;
				var mv2 = _v1.b;
				var mv3 = _v1.c;
				var remainingMeshFaceVertices = meshFaceVertices.b;
				var p3 = getPosition(mv3);
				var p2 = getPosition(mv2);
				var p1 = getPosition(mv1);
				var c = nextShadowVertexIndex + 2;
				var b = nextShadowVertexIndex + 1;
				var a = nextShadowVertexIndex;
				var $temp$getPosition = getPosition,
					$temp$neighborDict = neighborDict,
					$temp$meshFaceVertices = remainingMeshFaceVertices,
					$temp$nextShadowVertexIndex = nextShadowVertexIndex + 3,
					$temp$state = A6(
					$ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdge,
					p3,
					p1,
					c,
					a,
					neighborDict,
					A6(
						$ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdge,
						p2,
						p3,
						b,
						c,
						neighborDict,
						A6($ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdge, p1, p2, a, b, neighborDict, state)));
				getPosition = $temp$getPosition;
				neighborDict = $temp$neighborDict;
				meshFaceVertices = $temp$meshFaceVertices;
				nextShadowVertexIndex = $temp$nextShadowVertexIndex;
				state = $temp$state;
				continue joinEdges;
			} else {
				var _v2 = state;
				var shadowFaceIndices = _v2.a;
				var extraShadowVertices = _v2.b;
				return _Utils_Tuple2(
					shadowFaceIndices,
					$elm$core$List$reverse(extraShadowVertices));
			}
		}
	});
var $elm$core$Dict$Black = 1;
var $elm$core$Dict$RBNode_elm_builtin = F5(
	function (a, b, c, d, e) {
		return {$: -1, a: a, b: b, c: c, d: d, e: e};
	});
var $elm$core$Dict$Red = 0;
var $elm$core$Dict$balance = F5(
	function (color, key, value, left, right) {
		if ((right.$ === -1) && (!right.a)) {
			var _v1 = right.a;
			var rK = right.b;
			var rV = right.c;
			var rLeft = right.d;
			var rRight = right.e;
			if ((left.$ === -1) && (!left.a)) {
				var _v3 = left.a;
				var lK = left.b;
				var lV = left.c;
				var lLeft = left.d;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					key,
					value,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					rK,
					rV,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, left, rLeft),
					rRight);
			}
		} else {
			if ((((left.$ === -1) && (!left.a)) && (left.d.$ === -1)) && (!left.d.a)) {
				var _v5 = left.a;
				var lK = left.b;
				var lV = left.c;
				var _v6 = left.d;
				var _v7 = _v6.a;
				var llK = _v6.b;
				var llV = _v6.c;
				var llLeft = _v6.d;
				var llRight = _v6.e;
				var lRight = left.e;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					0,
					lK,
					lV,
					A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 1, key, value, lRight, right));
			} else {
				return A5($elm$core$Dict$RBNode_elm_builtin, color, key, value, left, right);
			}
		}
	});
var $elm$core$Dict$insertHelp = F3(
	function (key, value, dict) {
		if (dict.$ === -2) {
			return A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, $elm$core$Dict$RBEmpty_elm_builtin, $elm$core$Dict$RBEmpty_elm_builtin);
		} else {
			var nColor = dict.a;
			var nKey = dict.b;
			var nValue = dict.c;
			var nLeft = dict.d;
			var nRight = dict.e;
			var _v1 = A2($elm$core$Basics$compare, key, nKey);
			switch (_v1) {
				case 0:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						A3($elm$core$Dict$insertHelp, key, value, nLeft),
						nRight);
				case 1:
					return A5($elm$core$Dict$RBNode_elm_builtin, nColor, nKey, value, nLeft, nRight);
				default:
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						nLeft,
						A3($elm$core$Dict$insertHelp, key, value, nRight));
			}
		}
	});
var $elm$core$Dict$insert = F3(
	function (key, value, dict) {
		var _v0 = A3($elm$core$Dict$insertHelp, key, value, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$visitFaces = F5(
	function (getPosition, meshFaceVertices, nextShadowVertexIndex, shadowFaceIndices, neighborDict) {
		visitFaces:
		while (true) {
			if (meshFaceVertices.b) {
				var _v1 = meshFaceVertices.a;
				var mv1 = _v1.a;
				var mv2 = _v1.b;
				var mv3 = _v1.c;
				var remainingMeshFaceVertices = meshFaceVertices.b;
				var p3 = getPosition(mv3);
				var p2 = getPosition(mv2);
				var p1 = getPosition(mv1);
				var c = nextShadowVertexIndex + 2;
				var b = nextShadowVertexIndex + 1;
				var a = nextShadowVertexIndex;
				var updatedNeighborDict = A3(
					$elm$core$Dict$insert,
					A2($ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey, p1, p3),
					c,
					A3(
						$elm$core$Dict$insert,
						A2($ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey, p3, p2),
						b,
						A3(
							$elm$core$Dict$insert,
							A2($ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey, p2, p1),
							a,
							neighborDict)));
				var updatedShadowFaceIndices = A2(
					$elm$core$List$cons,
					_Utils_Tuple3(a, b, c),
					shadowFaceIndices);
				var $temp$getPosition = getPosition,
					$temp$meshFaceVertices = remainingMeshFaceVertices,
					$temp$nextShadowVertexIndex = nextShadowVertexIndex + 3,
					$temp$shadowFaceIndices = updatedShadowFaceIndices,
					$temp$neighborDict = updatedNeighborDict;
				getPosition = $temp$getPosition;
				meshFaceVertices = $temp$meshFaceVertices;
				nextShadowVertexIndex = $temp$nextShadowVertexIndex;
				shadowFaceIndices = $temp$shadowFaceIndices;
				neighborDict = $temp$neighborDict;
				continue visitFaces;
			} else {
				return _Utils_Tuple3(shadowFaceIndices, neighborDict, nextShadowVertexIndex);
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl = F3(
	function (meshBounds, getPosition, triangularMesh) {
		var meshFaceVertices = $ianmackenzie$elm_triangular_mesh$TriangularMesh$faceVertices(triangularMesh);
		var initialShadowVertices = A3(
			$elm$core$List$foldr,
			$ianmackenzie$elm_3d_scene$Scene3d$Mesh$collectShadowVertices(getPosition),
			_List_Nil,
			meshFaceVertices);
		var _v0 = A5($ianmackenzie$elm_3d_scene$Scene3d$Mesh$visitFaces, getPosition, meshFaceVertices, 0, _List_Nil, $elm$core$Dict$empty);
		var initialShadowFaceIndices = _v0.a;
		var neighborDict = _v0.b;
		var nextShadowVertexIndex = _v0.c;
		var _v1 = A5(
			$ianmackenzie$elm_3d_scene$Scene3d$Mesh$joinEdges,
			getPosition,
			neighborDict,
			meshFaceVertices,
			0,
			_Utils_Tuple3(initialShadowFaceIndices, _List_Nil, nextShadowVertexIndex));
		var allShadowFaceIndices = _v1.a;
		var extraShadowVertices = _v1.b;
		var allShadowVertices = $elm$core$List$isEmpty(extraShadowVertices) ? initialShadowVertices : _Utils_ap(initialShadowVertices, extraShadowVertices);
		return A3(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$Shadow,
			meshBounds,
			A2(
				$ianmackenzie$elm_triangular_mesh$TriangularMesh$indexed,
				$elm$core$Array$fromList(allShadowVertices),
				allShadowFaceIndices),
			A2($elm_explorations$webgl$WebGL$indexedTriangles, allShadowVertices, allShadowFaceIndices));
	});
var $ianmackenzie$elm_geometry$Triangle3d$vertices = function (_v0) {
	var triangleVertices = _v0;
	return triangleVertices;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadow = function (mesh) {
	switch (mesh.$) {
		case 0:
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow;
		case 1:
			var boundingBox = mesh.a;
			var meshTriangles = mesh.b;
			var vertexTriples = A2($elm$core$List$map, $ianmackenzie$elm_geometry$Triangle3d$vertices, meshTriangles);
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				$elm$core$Basics$identity,
				$ianmackenzie$elm_triangular_mesh$TriangularMesh$triangles(vertexTriples));
		case 2:
			var boundingBox = mesh.a;
			var meshTriangles = mesh.b;
			var vertexTriples = A2($elm$core$List$map, $ianmackenzie$elm_geometry$Triangle3d$vertices, meshTriangles);
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				$elm$core$Basics$identity,
				$ianmackenzie$elm_triangular_mesh$TriangularMesh$triangles(vertexTriples));
		case 3:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3($ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl, boundingBox, $elm$core$Basics$identity, triangularMesh);
		case 4:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.iv;
				},
				triangularMesh);
		case 5:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.iv;
				},
				triangularMesh);
		case 6:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.iv;
				},
				triangularMesh);
		case 7:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.iv;
				},
				triangularMesh);
		case 8:
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow;
		case 9:
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow;
		default:
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow;
	}
};
var $author$project$View$Scene$Shape$shadow = A2($elm$core$Basics$composeR, $author$project$View$Scene$Shape$mesh, $ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadow);
var $author$project$View$Scene$Models$hidesHut = F2(
	function (site, p) {
		var spot = $author$project$View$Scene$Models$hutSpot(site);
		return ($elm$core$Basics$abs(p.cm - spot.cm) < 2.1) && ((_Utils_cmp(p.cn, spot.cn + 1.4) < 0) && (_Utils_cmp(p.cn, spot.cn - 4) > 0));
	});
var $author$project$View$Scene$Models$hidesTerraces = F2(
	function (site, x) {
		return (site === 1) && ($elm$core$Basics$abs(x) < 8);
	});
var $author$project$View$Scene$Models$bareTree = F2(
	function (seed, size) {
		var branch = function (k) {
			var r = function (salt) {
				return $author$project$View$Scene$Palette$hash(((seed * 53) + (k * 7)) + salt);
			};
			var a = (2 * $elm$core$Basics$pi) * ((k / 7) + (0.1 * r(1)));
			var _v0 = _Utils_Tuple3(
				0.55 + (0.09 * k),
				0.42 + (0.25 * r(2)),
				0.45 + (0.35 * r(3)));
			var z0 = _v0.a;
			var reach = _v0.b;
			var rise = _v0.c;
			var tip = _Utils_Tuple3(
				reach * $elm$core$Basics$cos(a),
				reach * $elm$core$Basics$sin(a),
				z0 + rise);
			var twig = function (side) {
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					4,
					_Utils_Tuple2(0.022, 0.006),
					_Utils_Tuple3(
						(0.55 * reach) * $elm$core$Basics$cos(a),
						(0.55 * reach) * $elm$core$Basics$sin(a),
						z0 + (0.55 * rise)),
					_Utils_Tuple3(
						(0.95 * reach) * $elm$core$Basics$cos(a + side),
						(0.95 * reach) * $elm$core$Basics$sin(a + side),
						z0 + (rise * 1.05)));
			};
			return _Utils_ap(
				A5(
					$author$project$View$Scene$Shape$stick,
					4,
					4,
					_Utils_Tuple2(0.045, 0.012),
					_Utils_Tuple3(0, 0, z0),
					tip),
				_Utils_ap(
					twig(0.5),
					_Utils_ap(
						twig(-0.5),
						A4(
							$author$project$View$Scene$Shape$move,
							(0.8 * reach) * $elm$core$Basics$cos(a),
							(0.8 * reach) * $elm$core$Basics$sin(a),
							z0 + (0.86 * rise),
							A4(
								$author$project$View$Scene$Shape$stretch,
								0.1,
								0.1,
								0.05,
								A3($author$project$View$Scene$Shape$ball, 5, 3, 21))))));
		};
		return A2(
			$author$project$View$Scene$Shape$grow,
			size,
			_Utils_ap(
				A5(
					$author$project$View$Scene$Shape$stick,
					6,
					4,
					_Utils_Tuple2(0.13, 0.03),
					_Utils_Tuple3(0, 0, -0.2),
					_Utils_Tuple3(0.03, 0, 1.75)),
				A2(
					$elm$core$List$concatMap,
					branch,
					A2($elm$core$List$range, 0, 6))));
	});
var $author$project$View$Scene$Models$broadleaf = F4(
	function (far, seed, paint, size) {
		var r = function (k) {
			return $author$project$View$Scene$Palette$hash((seed * 53) + k);
		};
		var puff = F2(
			function (_v0, s) {
				var x = _v0.a;
				var y = _v0.b;
				var z = _v0.c;
				return A4(
					$author$project$View$Scene$Shape$move,
					x,
					y,
					z,
					A2(
						$author$project$View$Scene$Shape$turn,
						r(9) * 3,
						A4(
							$author$project$View$Scene$Shape$stretch,
							s,
							s,
							s * 0.86,
							far ? A3($author$project$View$Scene$Shape$ball, 6, 3, paint) : A3($author$project$View$Scene$Shape$ball, 8, 5, paint))));
			});
		return A2(
			$author$project$View$Scene$Shape$grow,
			size,
			A2(
				$author$project$View$Scene$Shape$turn,
				r(7) - 0.5,
				$elm$core$List$concat(
					_List_fromArray(
						[
							A5(
							$author$project$View$Scene$Shape$stick,
							6,
							4,
							_Utils_Tuple2(0.13, 0.08),
							_Utils_Tuple3(0, 0, -0.2),
							_Utils_Tuple3(0.05, 0, 0.9)),
							A2(
							puff,
							_Utils_Tuple3(0, 0, 1.35),
							0.68 + (0.12 * r(1))),
							A2(
							puff,
							_Utils_Tuple3(
								0.42,
								(-0.12) + (0.3 * r(2)),
								1.05),
							0.42 + (0.12 * r(3))),
							A2(
							puff,
							_Utils_Tuple3(
								-0.4,
								(-0.25) * r(4),
								1.12),
							0.44 + (0.12 * r(5))),
							A2(
							puff,
							_Utils_Tuple3(0.05, -0.42, 1.0),
							0.38 + (0.1 * r(6)))
						]))));
	});
var $author$project$View$Scene$Models$conifer = function (size) {
	return A2(
		$author$project$View$Scene$Shape$grow,
		size,
		$elm$core$List$concat(
			_List_fromArray(
				[
					A5(
					$author$project$View$Scene$Shape$stick,
					5,
					4,
					_Utils_Tuple2(0.12, 0.09),
					_Utils_Tuple3(0, 0, -0.2),
					_Utils_Tuple3(0, 0, 0.6)),
					A3(
					$author$project$View$Scene$Shape$lathe,
					9,
					2,
					_List_fromArray(
						[
							_Utils_Tuple3(0, 0.42, 0),
							_Utils_Tuple3(0.72, 0.45, 0.25),
							_Utils_Tuple3(0.24, 1.25, 0.75)
						])),
					A3(
					$author$project$View$Scene$Shape$lathe,
					9,
					2,
					_List_fromArray(
						[
							_Utils_Tuple3(0, 1.0, 0),
							_Utils_Tuple3(0.56, 1.05, 0.35),
							_Utils_Tuple3(0.16, 1.8, 0.85)
						])),
					A3(
					$author$project$View$Scene$Shape$lathe,
					9,
					2,
					_List_fromArray(
						[
							_Utils_Tuple3(0, 1.55, 0.1),
							_Utils_Tuple3(0.4, 1.6, 0.45),
							_Utils_Tuple3(0, 2.45, 1)
						]))
				])));
};
var $author$project$View$Scene$Models$tree = F4(
	function (site, seed, x, y) {
		var size = 0.95 + (0.55 * $author$project$View$Scene$Palette$hash(seed * 73));
		var pick = $author$project$View$Scene$Palette$hash(seed * 71);
		return {
			d6: A4(
				$author$project$View$Scene$Models$planted,
				site,
				x,
				y,
				(pick < 0.3) ? $author$project$View$Scene$Models$conifer(size * 0.95) : A2($author$project$View$Scene$Models$bareTree, seed, size)),
			eg: size,
			ej: pick < 0.3,
			gN: seed,
			e2: A4(
				$author$project$View$Scene$Models$planted,
				site,
				x,
				y,
				(pick < 0.3) ? $author$project$View$Scene$Models$conifer(size * 0.95) : ((pick < 0.4) ? A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 3, size) : ((pick < 0.68) ? A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 0, size) : A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 1, size)))),
			cm: x,
			cn: y
		};
	});
var $author$project$View$Scene$Models$trees = function (site) {
	return A2(
		$elm$core$List$filter,
		A2(
			$elm$core$Basics$composeR,
			$author$project$View$Scene$Models$hidesHut(site),
			$elm$core$Basics$not),
		A2(
			$elm$core$List$filterMap,
			function (t) {
				var hidesWater = A2(
					$elm$core$List$any,
					function (k) {
						return A3($author$project$View$Scene$Models$isWaterAt, site, t.cm, t.cn - k) || (A3($author$project$View$Scene$Models$isWaterAt, site, t.cm - 1, t.cn - k) || A3($author$project$View$Scene$Models$isWaterAt, site, t.cm + 1, t.cn - k));
					},
					A2($elm$core$List$range, 1, 3));
				var _v0 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v0.a;
				var y = _v0.b;
				return ((!t.e8) && ((t.cn < 12) && ((t.dV === 1) && (($author$project$View$Scene$Palette$hash(t.gN * 3) < 0.62) && ((!hidesWater) && ((!A2($author$project$View$Scene$Models$nearWater, site, t)) && ((!A3($author$project$View$Scene$Ground$inPaddy, site, x, y)) && (!A2($author$project$View$Scene$Models$hidesTerraces, site, x))))))))) ? $elm$core$Maybe$Just(
					A4(
						$author$project$View$Scene$Models$tree,
						site,
						t.gN,
						x + (0.4 * ($author$project$View$Scene$Palette$hash(t.gN * 7) - 0.5)),
						y + (0.4 * ($author$project$View$Scene$Palette$hash(t.gN * 11) - 0.5)))) : $elm$core$Maybe$Nothing;
			},
			$author$project$Domain$Pond$allTiles(site)));
};
var $author$project$View$Scene$Models$woods = function (site) {
	var spot = F2(
		function (k, _v0) {
			var x = _v0.a;
			var y = _v0.b;
			return A4(
				$author$project$View$Scene$Models$tree,
				site,
				1000 + k,
				x + (1.0 * ($author$project$View$Scene$Palette$hash((k * 5) + 7) - 0.5)),
				y + (0.9 * ($author$project$View$Scene$Palette$hash((k * 9) + 5) - 0.5)));
		});
	var sides = A2(
		$elm$core$List$concatMap,
		function (j) {
			return A2(
				$elm$core$List$concatMap,
				function (x) {
					return _List_fromArray(
						[
							_Utils_Tuple2(x, j * 1.6),
							_Utils_Tuple2(-x, j * 1.6)
						]);
				},
				_List_fromArray(
					[14, 15.8, 17.6, 19.4, 21.2, 23]));
		},
		A2($elm$core$List$range, -2, 5));
	var north = A2(
		$elm$core$List$concatMap,
		function (j) {
			return A2(
				$elm$core$List$map,
				function (i) {
					return _Utils_Tuple2(
						(i * 1.55) + (0.7 * A2($elm$core$Basics$modBy, 2, j)),
						9.6 + (j * 1.55));
				},
				A2($elm$core$List$range, -20, 20));
		},
		A2($elm$core$List$range, 0, 13));
	return A2(
		$elm$core$List$filter,
		function (p) {
			return ($author$project$View$Scene$Palette$hash(p.gN * 19) < 0.86) && (!A2($author$project$View$Scene$Models$hidesHut, site, p));
		},
		A2(
			$elm$core$List$indexedMap,
			spot,
			_Utils_ap(north, sides)));
};
var $author$project$View$Scene$Models$landscape = function (site) {
	var inside = $author$project$View$Scene$Models$trees(site);
	var fixed = $author$project$View$Scene$Models$alwaysThere(site);
	var around = $author$project$View$Scene$Models$woods(site);
	var near = _Utils_ap(
		inside,
		A2(
			$elm$core$List$filter,
			function (p) {
				return (p.cn < 15) && ($elm$core$Basics$abs(p.cm) < 21);
			},
			around));
	var model = F2(
		function (shape, crown) {
			return {
				ft: $author$project$View$Scene$Shape$mesh(shape),
				iC: $elm$core$Maybe$Just(
					$author$project$View$Scene$Shape$shadow(
						_Utils_ap(
							A2(
								$elm$core$List$concatMap,
								function (p) {
									return A4(
										$author$project$View$Scene$Models$planted,
										site,
										p.cm,
										p.cn,
										A2(
											$author$project$View$Scene$Shape$grow,
											p.eg,
											crown(p)));
								},
								near),
							$author$project$View$Scene$Models$buildingShadows(site))))
			};
		});
	return {
		h2: A2(
			model,
			_Utils_ap(
				A2(
					$elm$core$List$concatMap,
					function ($) {
						return $.d6;
					},
					_Utils_ap(inside, around)),
				fixed),
			function (p) {
				return p.ej ? A4(
					$author$project$View$Scene$Shape$move,
					0,
					0,
					1.2,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.5,
						0.5,
						0.8,
						A3($author$project$View$Scene$Shape$ball, 7, 4, 0))) : A5(
					$author$project$View$Scene$Shape$stick,
					4,
					4,
					_Utils_Tuple2(0.12, 0.03),
					_Utils_Tuple3(0, 0, 0),
					_Utils_Tuple3(0, 0, 1.7));
			}),
		h3: A2(
			model,
			_Utils_ap(
				A2(
					$elm$core$List$concatMap,
					function ($) {
						return $.e2;
					},
					_Utils_ap(inside, around)),
				_Utils_ap(
					$author$project$View$Scene$Models$grass(site),
					_Utils_ap(
						$elm$core$List$concat(
							$author$project$View$Scene$Models$bushes(site)),
						fixed))),
			function (_v0) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0,
					0,
					1.3,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.68,
						0.68,
						0.62,
						A3($author$project$View$Scene$Shape$ball, 7, 4, 0)));
			})
	};
};
var $author$project$View$PondScene$loopSteps = 48;
var $author$project$View$PondScene$loopAround = F2(
	function (site, heart) {
		var rim = function (k) {
			var a = ((2 * $elm$core$Basics$pi) * k) / $author$project$View$PondScene$loopSteps;
			var far = function (r) {
				far:
				while (true) {
					if ((r > 14) || (_Utils_cmp(
						A3(
							$author$project$View$Scene$Ground$height,
							site,
							heart.cm + (r * $elm$core$Basics$cos(a)),
							heart.cn + (r * $elm$core$Basics$sin(a))),
						-0.1) > 0)) {
						return r;
					} else {
						var $temp$r = r + 0.25;
						r = $temp$r;
						continue far;
					}
				}
			};
			return far(1);
		};
		var rims = A2($elm$core$Array$initialize, $author$project$View$PondScene$loopSteps, rim);
		var smooth = function (k) {
			return function (total) {
				return (total / 5) - 0.5;
			}(
				$elm$core$List$sum(
					A2(
						$elm$core$List$map,
						function (d) {
							return A2(
								$elm$core$Maybe$withDefault,
								1,
								A2(
									$elm$core$Array$get,
									A2($elm$core$Basics$modBy, $author$project$View$PondScene$loopSteps, k + d),
									rims));
						},
						A2($elm$core$List$range, -2, 2))));
		};
		return A2($elm$core$Array$initialize, $author$project$View$PondScene$loopSteps, smooth);
	});
var $author$project$View$Scene$Ground$riceRow = function (k) {
	return ((-9) - (0.45 * k)) - ((k > 9) ? 0.9 : 0);
};
var $author$project$View$Scene$Ground$terraceRows = function (site) {
	return A2(
		$elm$core$List$concatMap,
		function (_v0) {
			var from = _v0.a;
			return A2(
				$elm$core$List$map,
				function (k) {
					return (from + 0.25) + (0.45 * k);
				},
				A2($elm$core$List$range, 0, 3));
		},
		$author$project$View$Scene$Ground$bands(site));
};
var $author$project$View$Scene$Models$rice = F2(
	function (site, h) {
		var clump = F3(
			function (lean, x, y) {
				return A4(
					$author$project$View$Scene$Models$planted,
					site,
					x,
					y,
					$elm$core$List$concat(
						_List_fromArray(
							[
								A3(
								$author$project$View$Scene$Shape$blade,
								5,
								0.04,
								_Utils_Tuple3((((-0.16) * h) / 0.4) + lean, 0, h * 0.85)),
								A3(
								$author$project$View$Scene$Shape$blade,
								5,
								0.05,
								_Utils_Tuple3(lean, 0.02, h)),
								A3(
								$author$project$View$Scene$Shape$blade,
								5,
								0.04,
								_Utils_Tuple3(((0.16 * h) / 0.4) + lean, 0, h * 0.85))
							])));
			});
		var terraced = F2(
			function (row, y) {
				return A2(
					$elm$core$List$map,
					function (i) {
						return A3(
							clump,
							0.12 * ($author$project$View$Scene$Palette$hash((i * 7) + row) - 0.5),
							(-12.6) + (0.42 * i),
							y);
					},
					A2($elm$core$List$range, 0, 60));
			});
		return $author$project$View$Scene$Models$unshaded(
			_Utils_ap(
				$elm$core$List$concat(
					A2(
						$elm$core$List$indexedMap,
						terraced,
						$author$project$View$Scene$Ground$terraceRows(site))),
				A2(
					$elm$core$List$concatMap,
					function (field) {
						return A2(
							$elm$core$List$map,
							function (i) {
								var lean = 0.12 * ($author$project$View$Scene$Palette$hash((i * 7) + field) - 0.5);
								var _v0 = _Utils_Tuple2(
									((-23.15) + (6.8 * field)) + (0.42 * A2($elm$core$Basics$modBy, 15, i)),
									$author$project$View$Scene$Ground$riceRow((i / 15) | 0));
								var x = _v0.a;
								var y = _v0.b;
								return A3(clump, lean, x, y);
							},
							A2($elm$core$List$range, 0, 329));
					},
					A2($elm$core$List$range, -1, 7))));
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$mapVertices = F2(
	function (_function, _v0) {
		var mesh = _v0;
		return {
			K: mesh.K,
			aY: A2($elm$core$Array$map, _function, mesh.aY)
		};
	});
var $elm_explorations$webgl$WebGL$Mesh3 = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $elm_explorations$webgl$WebGL$triangles = $elm_explorations$webgl$WebGL$Mesh3(
	{fG: 3, fS: 0, gp: 4});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$empty = {K: _List_Nil, aY: $elm$core$Array$empty};
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$gridFaceIndices = F6(
	function (uSteps, uVertices, vVertices, uIndex0, vIndex0, accumulatedIndices) {
		gridFaceIndices:
		while (true) {
			var uIndex1 = A2($elm$core$Basics$modBy, uVertices, uIndex0 + 1);
			var rowStart1 = uVertices * A2($elm$core$Basics$modBy, vVertices, vIndex0 + 1);
			var rowStart0 = uVertices * vIndex0;
			var index11 = rowStart1 + uIndex1;
			var index10 = rowStart0 + uIndex1;
			var index01 = rowStart1 + uIndex0;
			var index00 = rowStart0 + uIndex0;
			var lowerFaceIndices = _Utils_Tuple3(index00, index10, index11);
			var upperFaceIndices = _Utils_Tuple3(index00, index11, index01);
			var updatedIndices = A2(
				$elm$core$List$cons,
				lowerFaceIndices,
				A2($elm$core$List$cons, upperFaceIndices, accumulatedIndices));
			if (uIndex0 > 0) {
				var $temp$uSteps = uSteps,
					$temp$uVertices = uVertices,
					$temp$vVertices = vVertices,
					$temp$uIndex0 = uIndex0 - 1,
					$temp$vIndex0 = vIndex0,
					$temp$accumulatedIndices = updatedIndices;
				uSteps = $temp$uSteps;
				uVertices = $temp$uVertices;
				vVertices = $temp$vVertices;
				uIndex0 = $temp$uIndex0;
				vIndex0 = $temp$vIndex0;
				accumulatedIndices = $temp$accumulatedIndices;
				continue gridFaceIndices;
			} else {
				if (vIndex0 > 0) {
					var $temp$uSteps = uSteps,
						$temp$uVertices = uVertices,
						$temp$vVertices = vVertices,
						$temp$uIndex0 = uSteps - 1,
						$temp$vIndex0 = vIndex0 - 1,
						$temp$accumulatedIndices = updatedIndices;
					uSteps = $temp$uSteps;
					uVertices = $temp$uVertices;
					vVertices = $temp$vVertices;
					uIndex0 = $temp$uIndex0;
					vIndex0 = $temp$vIndex0;
					accumulatedIndices = $temp$accumulatedIndices;
					continue gridFaceIndices;
				} else {
					return updatedIndices;
				}
			}
		}
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$gridImpl = F5(
	function (uSteps, vSteps, uVertices, vVertices, _function) {
		return ((uVertices <= 1) || (vVertices <= 1)) ? $ianmackenzie$elm_triangular_mesh$TriangularMesh$empty : {
			K: A6($ianmackenzie$elm_triangular_mesh$TriangularMesh$gridFaceIndices, uSteps, uVertices, vVertices, uSteps - 1, vSteps - 1, _List_Nil),
			aY: A2(
				$elm$core$Array$initialize,
				uVertices * vVertices,
				function (index) {
					return A2(
						_function,
						A2($elm$core$Basics$modBy, uVertices, index),
						(index / uVertices) | 0);
				})
		};
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$indexedGrid = F3(
	function (uSteps, vSteps, _function) {
		return A5($ianmackenzie$elm_triangular_mesh$TriangularMesh$gridImpl, uSteps, vSteps, uSteps + 1, vSteps + 1, _function);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$toIndexedFunction = F5(
	function (uSteps, vSteps, _function, uIndex, vIndex) {
		return A2(_function, uIndex / uSteps, vIndex / vSteps);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$grid = F3(
	function (uSteps, vSteps, _function) {
		return A3(
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$indexedGrid,
			uSteps,
			vSteps,
			A3($ianmackenzie$elm_triangular_mesh$TriangularMesh$toIndexedFunction, uSteps, vSteps, _function));
	});
var $author$project$View$Scene$Ground$step = 0.4;
var $author$project$View$Scene$Ground$grid = F2(
	function (vertex, area) {
		var ny = $elm$core$Basics$round((area.ig - area.iE) / $author$project$View$Scene$Ground$step);
		var nx = $elm$core$Basics$round((area.hx - area.iZ) / $author$project$View$Scene$Ground$step);
		return A3(
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$grid,
			nx,
			ny,
			F2(
				function (u, v) {
					return A2(vertex, area.iZ + (u * (area.hx - area.iZ)), area.iE + (v * (area.ig - area.iE)));
				}));
	});
var $author$project$View$Scene$Ground$waterVertices = function (site) {
	return A2(
		$author$project$View$Scene$Ground$grid,
		F2(
			function (x, y) {
				return {
					hO: A3($author$project$View$Scene$Ground$height, site, x, y),
					cm: x,
					cn: y
				};
			}),
		{hx: 12.8, ig: 9, iE: -6.6, iZ: -12.8});
};
var $author$project$View$Scene$Water$surfaceMesh = function (site) {
	return $elm_explorations$webgl$WebGL$triangles(
		$ianmackenzie$elm_triangular_mesh$TriangularMesh$faceVertices(
			A2(
				$ianmackenzie$elm_triangular_mesh$TriangularMesh$mapVertices,
				function (p) {
					return {
						iv: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, p.cm, p.cn, p.hO)
					};
				},
				$author$project$View$Scene$Ground$waterVertices(site))));
};
var $author$project$View$Scene$Ground$extent = {hx: 34, ig: 32, iE: -19, iZ: -34};
var $author$project$View$Scene$Ground$terrain = function (site) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Mesh$texturedFaces(
		A2(
			$author$project$View$Scene$Ground$grid,
			F2(
				function (x, y) {
					var d = 0.2;
					return {
						$8: $ianmackenzie$elm_geometry$Vector3d$normalize(
							A3(
								$ianmackenzie$elm_geometry$Vector3d$unitless,
								(A3($author$project$View$Scene$Ground$height, site, x - d, y) - A3($author$project$View$Scene$Ground$height, site, x + d, y)) / (2 * d),
								(A3($author$project$View$Scene$Ground$height, site, x, y - d) - A3($author$project$View$Scene$Ground$height, site, x, y + d)) / (2 * d),
								1)),
						iv: A3(
							$ianmackenzie$elm_geometry$Point3d$meters,
							x,
							y,
							A3($author$project$View$Scene$Ground$height, site, x, y)),
						iU: _Utils_Tuple2((x - $author$project$View$Scene$Ground$extent.iZ) / ($author$project$View$Scene$Ground$extent.hx - $author$project$View$Scene$Ground$extent.iZ), (y - $author$project$View$Scene$Ground$extent.iE) / ($author$project$View$Scene$Ground$extent.ig - $author$project$View$Scene$Ground$extent.iE))
					};
				}),
			$author$project$View$Scene$Ground$extent));
};
var $author$project$View$PondScene$prepare = function (site) {
	var heart = $author$project$View$PondScene$heartOf(site);
	var _v0 = $author$project$View$Scene$Models$landscape(site);
	var leafy = _v0.h3;
	var leafless = _v0.h2;
	return {
		ct: $author$project$View$Scene$Models$damFlowers(site),
		em: heart,
		eA: A2($author$project$View$PondScene$loopAround, site, heart),
		cR: leafy,
		e0: A2($author$project$View$Scene$Models$rice, site, 0.2),
		k: site,
		e7: A2($author$project$View$Scene$Models$rice, site, 0.1),
		dY: A2($author$project$View$Scene$Models$rice, site, 0.5),
		e8: $author$project$View$Scene$Ground$terrain(site),
		fh: $author$project$View$Scene$Water$surfaceMesh(site),
		fl: leafless
	};
};
var $author$project$Domain$Skill$starter = function (site) {
	if (site === 1) {
		return {eU: 0, e4: _List_Nil};
	} else {
		return {eU: 12, e4: _List_Nil};
	}
};
var $author$project$Main$NoPanel = {$: 0};
var $author$project$Main$Preparing = {$: 0};
var $author$project$Main$TitleScreen = 0;
var $author$project$Main$Unavailable = {$: 2};
var $author$project$Main$Low = 1;
var $author$project$Main$Tall = 2;
var $author$project$Main$Wide = 0;
var $ianmackenzie$elm_3d_camera$Camera3d$Perspective = 0;
var $ianmackenzie$elm_3d_camera$Camera3d$Angle = function (a) {
	return {$: 0, a: a};
};
var $ianmackenzie$elm_3d_camera$Camera3d$angle = function (givenAngle) {
	return $ianmackenzie$elm_3d_camera$Camera3d$Angle(givenAngle);
};
var $elm$core$Basics$asin = _Basics_asin;
var $elm$core$Basics$atan = _Basics_atan;
var $elm$core$Basics$degrees = function (angleInDegrees) {
	return (angleInDegrees * $elm$core$Basics$pi) / 180;
};
var $ianmackenzie$elm_geometry$Geometry$Types$Direction3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Vector3d$direction = function (_v0) {
	var v = _v0;
	var largestComponent = A2(
		$elm$core$Basics$max,
		$elm$core$Basics$abs(v.cm),
		A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cn),
			$elm$core$Basics$abs(v.Z)));
	if (!largestComponent) {
		return $elm$core$Maybe$Nothing;
	} else {
		var scaledZ = v.Z / largestComponent;
		var scaledY = v.cn / largestComponent;
		var scaledX = v.cm / largestComponent;
		var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
		return $elm$core$Maybe$Just(
			{cm: scaledX / scaledLength, cn: scaledY / scaledLength, Z: scaledZ / scaledLength});
	}
};
var $ianmackenzie$elm_units$Quantity$zero = 0;
var $ianmackenzie$elm_geometry$Point3d$distanceFrom = F2(
	function (_v0, _v1) {
		var p1 = _v0;
		var p2 = _v1;
		var deltaZ = p2.Z - p1.Z;
		var deltaY = p2.cn - p1.cn;
		var deltaX = p2.cm - p1.cm;
		var largestComponent = A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(deltaX),
			A2(
				$elm$core$Basics$max,
				$elm$core$Basics$abs(deltaY),
				$elm$core$Basics$abs(deltaZ)));
		if (!largestComponent) {
			return $ianmackenzie$elm_units$Quantity$zero;
		} else {
			var scaledZ = deltaZ / largestComponent;
			var scaledY = deltaY / largestComponent;
			var scaledX = deltaX / largestComponent;
			var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
			return scaledLength * largestComponent;
		}
	});
var $ianmackenzie$elm_geometry$Vector3d$dot = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return ((v1.cm * v2.cm) + (v1.cn * v2.cn)) + (v1.Z * v2.Z);
	});
var $ianmackenzie$elm_units$Quantity$greaterThan = F2(
	function (_v0, _v1) {
		var y = _v0;
		var x = _v1;
		return _Utils_cmp(x, y) > 0;
	});
var $ianmackenzie$elm_units$Quantity$lessThan = F2(
	function (_v0, _v1) {
		var y = _v0;
		var x = _v1;
		return _Utils_cmp(x, y) < 0;
	});
var $ianmackenzie$elm_geometry$Vector3d$minus = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return {cm: v1.cm - v2.cm, cn: v1.cn - v2.cn, Z: v1.Z - v2.Z};
	});
var $ianmackenzie$elm_geometry$Vector3d$projectionIn = F2(
	function (_v0, _v1) {
		var d = _v0;
		var v = _v1;
		var projectedLength = ((v.cm * d.cm) + (v.cn * d.cn)) + (v.Z * d.Z);
		return {cm: d.cm * projectedLength, cn: d.cn * projectedLength, Z: d.Z * projectedLength};
	});
var $ianmackenzie$elm_geometry$Vector3d$reverse = function (_v0) {
	var v = _v0;
	return {cm: -v.cm, cn: -v.cn, Z: -v.Z};
};
var $ianmackenzie$elm_geometry$Direction3d$orthonormalize = F3(
	function (xVector, xyVector, xyzVector) {
		return A2(
			$elm$core$Maybe$andThen,
			function (xDirection) {
				var yVector = A2(
					$ianmackenzie$elm_geometry$Vector3d$minus,
					A2($ianmackenzie$elm_geometry$Vector3d$projectionIn, xDirection, xyVector),
					xyVector);
				return A2(
					$elm$core$Maybe$andThen,
					function (yDirection) {
						var rightHandedZVector = A2($ianmackenzie$elm_geometry$Vector3d$cross, xyVector, xVector);
						var tripleProduct = A2($ianmackenzie$elm_geometry$Vector3d$dot, xyzVector, rightHandedZVector);
						var zVector = A2($ianmackenzie$elm_units$Quantity$greaterThan, $ianmackenzie$elm_units$Quantity$zero, tripleProduct) ? rightHandedZVector : (A2($ianmackenzie$elm_units$Quantity$lessThan, $ianmackenzie$elm_units$Quantity$zero, tripleProduct) ? $ianmackenzie$elm_geometry$Vector3d$reverse(rightHandedZVector) : $ianmackenzie$elm_geometry$Vector3d$zero);
						return A2(
							$elm$core$Maybe$map,
							function (zDirection) {
								return _Utils_Tuple3(xDirection, yDirection, zDirection);
							},
							$ianmackenzie$elm_geometry$Vector3d$direction(zVector));
					},
					$ianmackenzie$elm_geometry$Vector3d$direction(yVector));
			},
			$ianmackenzie$elm_geometry$Vector3d$direction(xVector));
	});
var $ianmackenzie$elm_geometry$Direction3d$perpendicularTo = function (_v0) {
	var d = _v0;
	var absZ = $elm$core$Basics$abs(d.Z);
	var absY = $elm$core$Basics$abs(d.cn);
	var absX = $elm$core$Basics$abs(d.cm);
	if (_Utils_cmp(absX, absY) < 1) {
		if (_Utils_cmp(absX, absZ) < 1) {
			var scale = $elm$core$Basics$sqrt((d.Z * d.Z) + (d.cn * d.cn));
			return {cm: 0, cn: (-d.Z) / scale, Z: d.cn / scale};
		} else {
			var scale = $elm$core$Basics$sqrt((d.cn * d.cn) + (d.cm * d.cm));
			return {cm: (-d.cn) / scale, cn: d.cm / scale, Z: 0};
		}
	} else {
		if (_Utils_cmp(absY, absZ) < 1) {
			var scale = $elm$core$Basics$sqrt((d.Z * d.Z) + (d.cm * d.cm));
			return {cm: d.Z / scale, cn: 0, Z: (-d.cm) / scale};
		} else {
			var scale = $elm$core$Basics$sqrt((d.cm * d.cm) + (d.cn * d.cn));
			return {cm: (-d.cn) / scale, cn: d.cm / scale, Z: 0};
		}
	}
};
var $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis = function (direction) {
	var xDirection = $ianmackenzie$elm_geometry$Direction3d$perpendicularTo(direction);
	var _v0 = xDirection;
	var dX = _v0;
	var _v1 = direction;
	var d = _v1;
	var yDirection = {cm: (d.cn * dX.Z) - (d.Z * dX.cn), cn: (d.Z * dX.cm) - (d.cm * dX.Z), Z: (d.cm * dX.cn) - (d.cn * dX.cm)};
	return _Utils_Tuple2(xDirection, yDirection);
};
var $ianmackenzie$elm_geometry$Direction3d$toVector = function (_v0) {
	var directionComponents = _v0;
	return directionComponents;
};
var $ianmackenzie$elm_geometry$Geometry$Types$SketchPlane3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$SketchPlane3d$unsafe = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_camera$Camera3d$Camera3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_units$Angle$atan2 = F2(
	function (_v0, _v1) {
		var y = _v0;
		var x = _v1;
		return A2($elm$core$Basics$atan2, y, x);
	});
var $ianmackenzie$elm_units$Quantity$half = function (_v0) {
	var value = _v0;
	return 0.5 * value;
};
var $ianmackenzie$elm_geometry$Geometry$Types$Frame3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Unsafe$Direction3d$unsafeCrossProduct = F2(
	function (_v0, _v1) {
		var d1 = _v0;
		var d2 = _v1;
		return {cm: (d1.cn * d2.Z) - (d1.Z * d2.cn), cn: (d1.Z * d2.cm) - (d1.cm * d2.Z), Z: (d1.cm * d2.cn) - (d1.cn * d2.cm)};
	});
var $ianmackenzie$elm_geometry$SketchPlane3d$xDirection = function (_v0) {
	var properties = _v0;
	return properties.hb;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$yDirection = function (_v0) {
	var properties = _v0;
	return properties.hc;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$normalDirection = function (sketchPlane) {
	return A2(
		$ianmackenzie$elm_geometry$Unsafe$Direction3d$unsafeCrossProduct,
		$ianmackenzie$elm_geometry$SketchPlane3d$xDirection(sketchPlane),
		$ianmackenzie$elm_geometry$SketchPlane3d$yDirection(sketchPlane));
};
var $ianmackenzie$elm_geometry$SketchPlane3d$originPoint = function (_v0) {
	var properties = _v0;
	return properties.gv;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$toFrame = function (sketchPlane) {
	return {
		gv: $ianmackenzie$elm_geometry$SketchPlane3d$originPoint(sketchPlane),
		hb: $ianmackenzie$elm_geometry$SketchPlane3d$xDirection(sketchPlane),
		hc: $ianmackenzie$elm_geometry$SketchPlane3d$yDirection(sketchPlane),
		i9: $ianmackenzie$elm_geometry$SketchPlane3d$normalDirection(sketchPlane)
	};
};
var $ianmackenzie$elm_units$Quantity$twice = function (_v0) {
	var value = _v0;
	return 2 * value;
};
var $ianmackenzie$elm_3d_camera$Camera3d$with = function (given) {
	return {
		bR: given.bR,
		fK: function () {
			var _v0 = given.hM;
			if (!_v0.$) {
				var givenAngle = _v0.a;
				return givenAngle;
			} else {
				var givenHeight = _v0.a;
				return $ianmackenzie$elm_units$Quantity$twice(
					A2(
						$ianmackenzie$elm_units$Angle$atan2,
						$ianmackenzie$elm_units$Quantity$half(givenHeight),
						given.bR));
			}
		}(),
		fM: $ianmackenzie$elm_geometry$SketchPlane3d$toFrame(given.ff),
		ba: given.ba
	};
};
var $ianmackenzie$elm_geometry$SketchPlane3d$through = F2(
	function (givenOrigin, givenNormalDirection) {
		var _v0 = $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis(givenNormalDirection);
		var computedXDirection = _v0.a;
		var computedYDirection = _v0.b;
		return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
			{gv: givenOrigin, hb: computedXDirection, hc: computedYDirection});
	});
var $ianmackenzie$elm_geometry$SketchPlane3d$withNormalDirection = F2(
	function (givenNormalDirection, givenOrigin) {
		return A2($ianmackenzie$elm_geometry$SketchPlane3d$through, givenOrigin, givenNormalDirection);
	});
var $ianmackenzie$elm_3d_camera$Camera3d$lookAt = function (given) {
	var zVector = A2($ianmackenzie$elm_geometry$Vector3d$from, given.hK, given.hE);
	var yVector = $ianmackenzie$elm_geometry$Direction3d$toVector(given.fe);
	var xVector = A2($ianmackenzie$elm_geometry$Vector3d$cross, zVector, yVector);
	var computedViewPlane = function () {
		var _v0 = A3($ianmackenzie$elm_geometry$Direction3d$orthonormalize, zVector, yVector, xVector);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var normalizedZDirection = _v1.a;
			var normalizedYDirection = _v1.b;
			var normalizedXDirection = _v1.c;
			return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
				{gv: given.hE, hb: normalizedXDirection, hc: normalizedYDirection});
		} else {
			var _v2 = $ianmackenzie$elm_geometry$Vector3d$direction(zVector);
			if (!_v2.$) {
				var zDirection = _v2.a;
				return A2($ianmackenzie$elm_geometry$SketchPlane3d$withNormalDirection, zDirection, given.hE);
			} else {
				var _v3 = $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis(given.fe);
				var arbitraryZDirection = _v3.a;
				var arbitraryXDirection = _v3.b;
				return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
					{gv: given.hE, hb: arbitraryXDirection, hc: given.fe});
			}
		}
	}();
	return $ianmackenzie$elm_3d_camera$Camera3d$with(
		{
			bR: A2($ianmackenzie$elm_geometry$Point3d$distanceFrom, given.hE, given.hK),
			hM: given.hM,
			ba: given.ba,
			ff: computedViewPlane
		});
};
var $ianmackenzie$elm_geometry$Direction3d$unsafe = function (givenComponents) {
	return givenComponents;
};
var $ianmackenzie$elm_geometry$Direction3d$positiveZ = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cm: 0, cn: 0, Z: 1});
var $elm_explorations$linear_algebra$Math$Matrix4$transform = _MJS_v3mul4x4;
var $author$project$View$PondScene$project = F4(
	function (st, x, y, z) {
		var p = A2(
			$elm_explorations$linear_algebra$Math$Matrix4$transform,
			st.ba,
			A3($elm_explorations$linear_algebra$Math$Vector3$vec3, x, y, z));
		return _Utils_Tuple2(
			(($elm_explorations$linear_algebra$Math$Vector3$getX(p) + 1) / 2) * st.aZ,
			((1 - $elm_explorations$linear_algebra$Math$Vector3$getY(p)) / 2) * st.bn);
	});
var $ianmackenzie$elm_units$Angle$radians = function (numRadians) {
	return numRadians;
};
var $elm$core$Basics$tan = _Basics_tan;
var $ianmackenzie$elm_units$Length$meters = function (numMeters) {
	return numMeters;
};
var $author$project$View$PondScene$clipDepth = $ianmackenzie$elm_units$Length$meters(5);
var $ianmackenzie$elm_geometry$BoundingBox3d$maxX = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gh;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$maxY = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gi;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$maxZ = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gj;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minX = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gk;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minY = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gl;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minZ = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.gm;
};
var $ianmackenzie$elm_units$Quantity$minus = F2(
	function (_v0, _v1) {
		var y = _v0;
		var x = _v1;
		return x - y;
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$dimensions = function (boundingBox) {
	return _Utils_Tuple3(
		A2(
			$ianmackenzie$elm_units$Quantity$minus,
			$ianmackenzie$elm_geometry$BoundingBox3d$minX(boundingBox),
			$ianmackenzie$elm_geometry$BoundingBox3d$maxX(boundingBox)),
		A2(
			$ianmackenzie$elm_units$Quantity$minus,
			$ianmackenzie$elm_geometry$BoundingBox3d$minY(boundingBox),
			$ianmackenzie$elm_geometry$BoundingBox3d$maxY(boundingBox)),
		A2(
			$ianmackenzie$elm_units$Quantity$minus,
			$ianmackenzie$elm_geometry$BoundingBox3d$minZ(boundingBox),
			$ianmackenzie$elm_geometry$BoundingBox3d$maxZ(boundingBox)));
};
var $ianmackenzie$elm_geometry$BoundingBox3d$extrema = function (boundingBox) {
	var _v0 = boundingBox;
	var b = _v0;
	return {gh: b.gh, gi: b.gi, gj: b.gj, gk: b.gk, gl: b.gl, gm: b.gm};
};
var $ianmackenzie$elm_geometry$Frame3d$copy = function (_v0) {
	var properties = _v0;
	return properties;
};
var $ianmackenzie$elm_3d_camera$Camera3d$frame = function (_v0) {
	var camera = _v0;
	return $ianmackenzie$elm_geometry$Frame3d$copy(camera.fM);
};
var $ianmackenzie$elm_geometry$BoundingBox3d$hullHelp = F7(
	function (currentMinX, currentMaxX, currentMinY, currentMaxY, currentMinZ, currentMaxZ, points) {
		hullHelp:
		while (true) {
			if (points.b) {
				var next = points.a;
				var rest = points.b;
				var _v1 = next;
				var x = _v1.cm;
				var y = _v1.cn;
				var z = _v1.Z;
				var $temp$currentMinX = A2($elm$core$Basics$min, x, currentMinX),
					$temp$currentMaxX = A2($elm$core$Basics$max, x, currentMaxX),
					$temp$currentMinY = A2($elm$core$Basics$min, y, currentMinY),
					$temp$currentMaxY = A2($elm$core$Basics$max, y, currentMaxY),
					$temp$currentMinZ = A2($elm$core$Basics$min, z, currentMinZ),
					$temp$currentMaxZ = A2($elm$core$Basics$max, z, currentMaxZ),
					$temp$points = rest;
				currentMinX = $temp$currentMinX;
				currentMaxX = $temp$currentMaxX;
				currentMinY = $temp$currentMinY;
				currentMaxY = $temp$currentMaxY;
				currentMinZ = $temp$currentMinZ;
				currentMaxZ = $temp$currentMaxZ;
				points = $temp$points;
				continue hullHelp;
			} else {
				return {gh: currentMaxX, gi: currentMaxY, gj: currentMaxZ, gk: currentMinX, gl: currentMinY, gm: currentMinZ};
			}
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$hull = F2(
	function (first, rest) {
		var _v0 = first;
		var x = _v0.cm;
		var y = _v0.cn;
		var z = _v0.Z;
		return A7($ianmackenzie$elm_geometry$BoundingBox3d$hullHelp, x, x, y, y, z, z, rest);
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$hullN = function (points) {
	if (points.b) {
		var first = points.a;
		var rest = points.b;
		return $elm$core$Maybe$Just(
			A2($ianmackenzie$elm_geometry$BoundingBox3d$hull, first, rest));
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $ianmackenzie$elm_geometry$Vector3d$length = function (_v0) {
	var v = _v0;
	var largestComponent = A2(
		$elm$core$Basics$max,
		$elm$core$Basics$abs(v.cm),
		A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cn),
			$elm$core$Basics$abs(v.Z)));
	if (!largestComponent) {
		return $ianmackenzie$elm_units$Quantity$zero;
	} else {
		var scaledZ = v.Z / largestComponent;
		var scaledY = v.cn / largestComponent;
		var scaledX = v.cm / largestComponent;
		var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
		return scaledLength * largestComponent;
	}
};
var $ianmackenzie$elm_units$Quantity$max = F2(
	function (_v0, _v1) {
		var x = _v0;
		var y = _v1;
		return A2($elm$core$Basics$max, x, y);
	});
var $elm_explorations$linear_algebra$Math$Matrix4$mul = _MJS_m4x4mul;
var $ianmackenzie$elm_units$Quantity$multiplyBy = F2(
	function (scale, _v0) {
		var value = _v0;
		return scale * value;
	});
var $ianmackenzie$elm_units$Quantity$negate = function (_v0) {
	var value = _v0;
	return -value;
};
var $ianmackenzie$elm_geometry$Point3d$origin = {cm: 0, cn: 0, Z: 0};
var $ianmackenzie$elm_units$Quantity$plus = F2(
	function (_v0, _v1) {
		var y = _v0;
		var x = _v1;
		return x + y;
	});
var $ianmackenzie$elm_units$Quantity$abs = function (_v0) {
	var value = _v0;
	return $elm$core$Basics$abs(value);
};
var $ianmackenzie$elm_3d_camera$Camera3d$focalDistance = function (_v0) {
	var camera = _v0;
	return camera.bR;
};
var $ianmackenzie$elm_3d_camera$Camera3d$fovAngle = function (_v0) {
	var camera = _v0;
	return camera.fK;
};
var $ianmackenzie$elm_units$Angle$tan = function (_v0) {
	var angle = _v0;
	return $elm$core$Basics$tan(angle);
};
var $ianmackenzie$elm_3d_camera$Camera3d$frustumSlope = function (camera) {
	return $ianmackenzie$elm_units$Angle$tan(
		$ianmackenzie$elm_units$Quantity$half(
			$ianmackenzie$elm_3d_camera$Camera3d$fovAngle(camera)));
};
var $ianmackenzie$elm_3d_camera$Camera3d$fovHeight = function (camera) {
	return $ianmackenzie$elm_units$Quantity$twice(
		A2(
			$ianmackenzie$elm_units$Quantity$multiplyBy,
			$ianmackenzie$elm_3d_camera$Camera3d$frustumSlope(camera),
			$ianmackenzie$elm_3d_camera$Camera3d$focalDistance(camera)));
};
var $elm_explorations$linear_algebra$Math$Matrix4$fromRecord = _MJS_m4x4fromRecord;
var $elm$core$Basics$isInfinite = _Basics_isInfinite;
var $ianmackenzie$elm_3d_camera$Camera3d$projection = function (_v0) {
	var camera = _v0;
	return camera.ba;
};
var $ianmackenzie$elm_3d_camera$WebGL$Matrices$projectionMatrix = F2(
	function (camera, _v0) {
		var nearClipDepth = _v0.ie;
		var farClipDepth = _v0.hH;
		var aspectRatio = _v0.fr;
		var frustumSlope = $ianmackenzie$elm_3d_camera$Camera3d$frustumSlope(camera);
		var _v1 = $ianmackenzie$elm_units$Quantity$abs(nearClipDepth);
		var n = _v1;
		var _v2 = $ianmackenzie$elm_units$Quantity$abs(farClipDepth);
		var f = _v2;
		var _v3 = $ianmackenzie$elm_3d_camera$Camera3d$projection(camera);
		if (!_v3) {
			return $elm$core$Basics$isInfinite(f) ? $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{f0: 1 / (aspectRatio * frustumSlope), f1: 0, f2: 0, f3: 0, f4: 0, f5: 1 / frustumSlope, f6: 0, f7: 0, f8: 0, f9: 0, ga: -1, gb: (-2) * n, gc: 0, gd: 0, ge: -1, gf: 0}) : $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{f0: 1 / (aspectRatio * frustumSlope), f1: 0, f2: 0, f3: 0, f4: 0, f5: 1 / frustumSlope, f6: 0, f7: 0, f8: 0, f9: 0, ga: (-(f + n)) / (f - n), gb: (((-2) * f) * n) / (f - n), gc: 0, gd: 0, ge: -1, gf: 0});
		} else {
			var _v4 = $ianmackenzie$elm_3d_camera$Camera3d$fovHeight(camera);
			var h = _v4;
			return $elm$core$Basics$isInfinite(f) ? $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{f0: 2 / (aspectRatio * h), f1: 0, f2: 0, f3: 0, f4: 0, f5: 2 / h, f6: 0, f7: 0, f8: 0, f9: 0, ga: 0, gb: -1, gc: 0, gd: 0, ge: 0, gf: 1}) : $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{f0: 2 / (aspectRatio * h), f1: 0, f2: 0, f3: 0, f4: 0, f5: 2 / h, f6: 0, f7: 0, f8: 0, f9: 0, ga: (-2) / (f - n), gb: (-(f + n)) / (f - n), gc: 0, gd: 0, ge: 0, gf: 1});
		}
	});
var $ianmackenzie$elm_geometry$Point3d$relativeTo = F2(
	function (_v0, _v1) {
		var frame = _v0;
		var p = _v1;
		var _v2 = frame.gv;
		var p0 = _v2;
		var deltaX = p.cm - p0.cm;
		var deltaY = p.cn - p0.cn;
		var deltaZ = p.Z - p0.Z;
		var _v3 = frame.i9;
		var k = _v3;
		var _v4 = frame.hc;
		var j = _v4;
		var _v5 = frame.hb;
		var i = _v5;
		return {cm: ((deltaX * i.cm) + (deltaY * i.cn)) + (deltaZ * i.Z), cn: ((deltaX * j.cm) + (deltaY * j.cn)) + (deltaZ * j.Z), Z: ((deltaX * k.cm) + (deltaY * k.cn)) + (deltaZ * k.Z)};
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$from = F2(
	function (firstPoint, secondPoint) {
		var _v0 = secondPoint;
		var p2 = _v0;
		var x2 = p2.cm;
		var y2 = p2.cn;
		var z2 = p2.Z;
		var _v1 = firstPoint;
		var p1 = _v1;
		var x1 = p1.cm;
		var y1 = p1.cn;
		var z1 = p1.Z;
		return {
			gh: A2($elm$core$Basics$max, x1, x2),
			gi: A2($elm$core$Basics$max, y1, y2),
			gj: A2($elm$core$Basics$max, z1, z2),
			gk: A2($elm$core$Basics$min, x1, x2),
			gl: A2($elm$core$Basics$min, y1, y2),
			gm: A2($elm$core$Basics$min, z1, z2)
		};
	});
var $author$project$View$PondScene$sceneBounds = A2(
	$ianmackenzie$elm_geometry$BoundingBox3d$from,
	A3($ianmackenzie$elm_geometry$Point3d$meters, $author$project$View$Scene$Ground$extent.iZ - 1, $author$project$View$Scene$Ground$extent.iE - 1, -9),
	A3($ianmackenzie$elm_geometry$Point3d$meters, $author$project$View$Scene$Ground$extent.hx + 1, $author$project$View$Scene$Ground$extent.ig + 1, 11));
var $ianmackenzie$elm_geometry$BoundingBox3d$singleton = function (point) {
	var _v0 = point;
	var x = _v0.cm;
	var y = _v0.cn;
	var z = _v0.Z;
	return {gh: x, gi: y, gj: z, gk: x, gl: y, gm: z};
};
var $ianmackenzie$elm_geometry$Direction3d$positiveX = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cm: 1, cn: 0, Z: 0});
var $ianmackenzie$elm_geometry$Direction3d$x = $ianmackenzie$elm_geometry$Direction3d$positiveX;
var $ianmackenzie$elm_geometry$Direction3d$positiveY = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cm: 0, cn: 1, Z: 0});
var $ianmackenzie$elm_geometry$Direction3d$y = $ianmackenzie$elm_geometry$Direction3d$positiveY;
var $ianmackenzie$elm_geometry$Direction3d$z = $ianmackenzie$elm_geometry$Direction3d$positiveZ;
var $ianmackenzie$elm_geometry$Frame3d$atOrigin = {gv: $ianmackenzie$elm_geometry$Point3d$origin, hb: $ianmackenzie$elm_geometry$Direction3d$x, hc: $ianmackenzie$elm_geometry$Direction3d$y, i9: $ianmackenzie$elm_geometry$Direction3d$z};
var $ianmackenzie$elm_geometry$Frame3d$originPoint = function (_v0) {
	var properties = _v0;
	return properties.gv;
};
var $ianmackenzie$elm_geometry$Direction3d$relativeTo = F2(
	function (_v0, _v1) {
		var frame = _v0;
		var d = _v1;
		var _v2 = frame.i9;
		var k = _v2;
		var _v3 = frame.hc;
		var j = _v3;
		var _v4 = frame.hb;
		var i = _v4;
		return {cm: ((d.cm * i.cm) + (d.cn * i.cn)) + (d.Z * i.Z), cn: ((d.cm * j.cm) + (d.cn * j.cn)) + (d.Z * j.Z), Z: ((d.cm * k.cm) + (d.cn * k.cn)) + (d.Z * k.Z)};
	});
var $ianmackenzie$elm_geometry$Frame3d$xDirection = function (_v0) {
	var properties = _v0;
	return properties.hb;
};
var $ianmackenzie$elm_geometry$Frame3d$yDirection = function (_v0) {
	var properties = _v0;
	return properties.hc;
};
var $ianmackenzie$elm_geometry$Frame3d$zDirection = function (_v0) {
	var properties = _v0;
	return properties.i9;
};
var $ianmackenzie$elm_geometry$Frame3d$relativeTo = F2(
	function (otherFrame, frame) {
		return {
			gv: A2(
				$ianmackenzie$elm_geometry$Point3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$originPoint(frame)),
			hb: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$xDirection(frame)),
			hc: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$yDirection(frame)),
			i9: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$zDirection(frame))
		};
	});
var $ianmackenzie$elm_geometry$Direction3d$unwrap = function (_v0) {
	var coordinates = _v0;
	return coordinates;
};
var $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Frame3d$toMat4 = function (frame) {
	var p = $ianmackenzie$elm_geometry$Point3d$unwrap(
		$ianmackenzie$elm_geometry$Frame3d$originPoint(frame));
	var k = $ianmackenzie$elm_geometry$Direction3d$unwrap(
		$ianmackenzie$elm_geometry$Frame3d$zDirection(frame));
	var j = $ianmackenzie$elm_geometry$Direction3d$unwrap(
		$ianmackenzie$elm_geometry$Frame3d$yDirection(frame));
	var i = $ianmackenzie$elm_geometry$Direction3d$unwrap(
		$ianmackenzie$elm_geometry$Frame3d$xDirection(frame));
	return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
		{f0: i.cm, f1: j.cm, f2: k.cm, f3: p.cm, f4: i.cn, f5: j.cn, f6: k.cn, f7: p.cn, f8: i.Z, f9: j.Z, ga: k.Z, gb: p.Z, gc: 0, gd: 0, ge: 0, gf: 1});
};
var $ianmackenzie$elm_3d_camera$WebGL$Matrices$modelViewMatrix = F2(
	function (modelFrame, camera) {
		return $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Frame3d$toMat4(
			A2(
				$ianmackenzie$elm_geometry$Frame3d$relativeTo,
				$ianmackenzie$elm_3d_camera$Camera3d$frame(camera),
				modelFrame));
	});
var $ianmackenzie$elm_3d_camera$WebGL$Matrices$viewMatrix = function (camera) {
	return A2($ianmackenzie$elm_3d_camera$WebGL$Matrices$modelViewMatrix, $ianmackenzie$elm_geometry$Frame3d$atOrigin, camera);
};
var $ianmackenzie$elm_geometry$Point3d$xyz = F3(
	function (_v0, _v1, _v2) {
		var x = _v0;
		var y = _v1;
		var z = _v2;
		return {cm: x, cn: y, Z: z};
	});
var $ianmackenzie$elm_geometry$Vector3d$xyz = F3(
	function (_v0, _v1, _v2) {
		var x = _v0;
		var y = _v1;
		var z = _v2;
		return {cm: x, cn: y, Z: z};
	});
var $author$project$View$PondScene$viewProjection = F2(
	function (camera, aspect) {
		var b = $ianmackenzie$elm_geometry$BoundingBox3d$extrema($author$project$View$PondScene$sceneBounds);
		var corners = A2(
			$elm$core$List$map,
			$ianmackenzie$elm_geometry$Point3d$relativeTo(
				$ianmackenzie$elm_3d_camera$Camera3d$frame(camera)),
			A2(
				$elm$core$List$concatMap,
				function (x) {
					return A2(
						$elm$core$List$concatMap,
						function (y) {
							return A2(
								$elm$core$List$map,
								A2($ianmackenzie$elm_geometry$Point3d$xyz, x, y),
								_List_fromArray(
									[b.gm, b.gj]));
						},
						_List_fromArray(
							[b.gl, b.gi]));
				},
				_List_fromArray(
					[b.gk, b.gh])));
		var bounds = A2(
			$elm$core$Maybe$withDefault,
			$ianmackenzie$elm_geometry$BoundingBox3d$singleton($ianmackenzie$elm_geometry$Point3d$origin),
			$ianmackenzie$elm_geometry$BoundingBox3d$hullN(corners));
		var diameter = function (_v0) {
			var dx = _v0.a;
			var dy = _v0.b;
			var dz = _v0.c;
			return $ianmackenzie$elm_geometry$Vector3d$length(
				A3($ianmackenzie$elm_geometry$Vector3d$xyz, dx, dy, dz));
		}(
			$ianmackenzie$elm_geometry$BoundingBox3d$dimensions(bounds));
		var far = A2(
			$ianmackenzie$elm_units$Quantity$multiplyBy,
			1.01,
			A2(
				$ianmackenzie$elm_units$Quantity$plus,
				diameter,
				$ianmackenzie$elm_units$Quantity$negate(
					$ianmackenzie$elm_geometry$BoundingBox3d$minZ(bounds))));
		var near = A2(
			$ianmackenzie$elm_units$Quantity$multiplyBy,
			0.99,
			A2(
				$ianmackenzie$elm_units$Quantity$max,
				$author$project$View$PondScene$clipDepth,
				$ianmackenzie$elm_units$Quantity$negate(
					$ianmackenzie$elm_geometry$BoundingBox3d$maxZ(bounds))));
		return A2(
			$elm_explorations$linear_algebra$Math$Matrix4$mul,
			A2(
				$ianmackenzie$elm_3d_camera$WebGL$Matrices$projectionMatrix,
				camera,
				{fr: aspect, hH: far, ie: near}),
			$ianmackenzie$elm_3d_camera$WebGL$Matrices$viewMatrix(camera));
	});
var $author$project$View$PondScene$stage = F2(
	function (site, area) {
		var roomy = A3(
			$elm$core$Basics$clamp,
			39,
			48,
			$elm$core$Basics$asin(
				A3(
					$elm$core$Basics$clamp,
					0,
					1,
					(((((area.bn - area.iP) - area.hi) * 752) / area.aZ) / 262) * $elm$core$Basics$sin(
						$elm$core$Basics$degrees(39)))) * (180 / $elm$core$Basics$pi));
		var pitch = A2(
			$elm$core$Basics$max,
			roomy,
			A3($elm$core$Basics$clamp, 39, 64, 39 + ((1.45 - (area.aZ / area.bn)) * 32)));
		var density = A2(
			$elm$core$Basics$min,
			A2($elm$core$Basics$min, 2, area.dI),
			$elm$core$Basics$sqrt(2600000 / (area.aZ * area.bn)));
		var _v0 = _Utils_Tuple2(
			752,
			(262 * $elm$core$Basics$sin(
				$elm$core$Basics$degrees(pitch))) / $elm$core$Basics$sin(
				$elm$core$Basics$degrees(39)));
		var pondWidth = _v0.a;
		var pondHeight = _v0.b;
		var scale = A2(
			$elm$core$Basics$min,
			area.aZ / pondWidth,
			A2($elm$core$Basics$max, 60, (area.bn - area.iP) - area.hi) / pondHeight);
		var target = (area.iP + (((area.bn - area.iP) - area.hi) / 2)) / scale;
		var _v1 = function () {
			if (!site) {
				return _Utils_Tuple3(1, 8.2, -8.2);
			} else {
				return (_Utils_cmp(area.aZ, area.bn) < 0) ? _Utils_Tuple3(2.2, -0.6, -8.2) : _Utils_Tuple3(1.6, 2.4, -8.2);
			}
		}();
		var zoom = _v1.a;
		var far = _v1.b;
		var near = _v1.c;
		var middle = function (st) {
			return (A4($author$project$View$PondScene$project, st, 0, far, 0).b + A4($author$project$View$PondScene$project, st, 0, near, 0).b) / 2;
		};
		var _v3 = _Utils_Tuple2(area.aZ / scale, area.bn / scale);
		var w = _v3.a;
		var h = _v3.b;
		var at = function (y) {
			var distance = 43.5;
			var cam = $ianmackenzie$elm_3d_camera$Camera3d$lookAt(
				{
					hE: A3(
						$ianmackenzie$elm_geometry$Point3d$meters,
						0,
						y - (distance * $elm$core$Basics$cos(
							$elm$core$Basics$degrees(pitch))),
						distance * $elm$core$Basics$sin(
							$elm$core$Basics$degrees(pitch))),
					hK: A3($ianmackenzie$elm_geometry$Point3d$meters, 0, y, 0),
					hM: $ianmackenzie$elm_3d_camera$Camera3d$angle(
						$ianmackenzie$elm_units$Angle$radians(
							2 * $elm$core$Basics$atan(
								(($elm$core$Basics$tan(
									$elm$core$Basics$degrees(11.75)) * h) / 480) / zoom))),
					ba: 0,
					fe: $ianmackenzie$elm_geometry$Direction3d$positiveZ
				});
			return {
				cs: cam,
				bn: h,
				ep: A3($elm$core$Basics$clamp, 1, 1.7, 0.85 / scale),
				dJ: _Utils_Tuple2(
					$elm$core$Basics$round(area.aZ * density),
					$elm$core$Basics$round(area.bn * density)),
				ba: A2($author$project$View$PondScene$viewProjection, cam, w / h),
				aZ: w,
				fn: zoom
			};
		};
		var search = F3(
			function (n, low, high) {
				search:
				while (true) {
					var y = (low + high) / 2;
					if (n <= 0) {
						return at(y);
					} else {
						if (_Utils_cmp(
							middle(
								at(y)),
							target) < 0) {
							var $temp$n = n - 1,
								$temp$low = y,
								$temp$high = high;
							n = $temp$n;
							low = $temp$low;
							high = $temp$high;
							continue search;
						} else {
							var $temp$n = n - 1,
								$temp$low = low,
								$temp$high = y;
							n = $temp$n;
							low = $temp$low;
							high = $temp$high;
							continue search;
						}
					}
				}
			});
		return A3(search, 16, -12, 14);
	});
var $author$project$Main$arrange = F2(
	function (site, screen) {
		var on = F3(
			function (layout, top, bottom) {
				return _Utils_Tuple2(
					layout,
					A2(
						$author$project$View$PondScene$stage,
						site,
						{hi: bottom, bn: screen.bn, dI: screen.dI, iP: top, aZ: screen.aZ}));
			});
		return ((_Utils_cmp(screen.aZ, 0.95 * screen.bn) < 0) || (screen.aZ < 700)) ? A3(on, 2, 90, 14) : ((screen.bn < 600) ? A3(on, 1, 44, 6) : A3(on, 0, 50, 14));
	});
var $author$project$Domain$Crayfish$Active = 0;
var $author$project$Domain$Crayfish$Adult = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $author$project$Domain$Water$Full = {$: 0};
var $author$project$Domain$Crayfish$Juvenile = {$: 0};
var $author$project$Domain$Crayfish$Large = 1;
var $author$project$Domain$Story$Welcome = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Crayfish$getState = F2(
	function (state, s) {
		switch (state) {
			case 0:
				return s.an;
			case 1:
				return s.aq;
			default:
				return s.cr;
		}
	});
var $author$project$Domain$Crayfish$inState = F2(
	function (state, _v0) {
		var c = _v0;
		return A2($author$project$Domain$Crayfish$getState, state, c.cK) + A2($author$project$Domain$Crayfish$getState, state, c.cF);
	});
var $author$project$Domain$Crayfish$active = $author$project$Domain$Crayfish$inState(0);
var $author$project$Domain$Crayfish$isAdult = function (cl) {
	switch (cl.$) {
		case 0:
			return false;
		case 1:
			return false;
		default:
			return true;
	}
};
var $author$project$Domain$Crayfish$Brooding = 2;
var $author$project$Domain$Crayfish$InBurrow = 1;
var $author$project$Domain$Crayfish$Medium = 0;
var $author$project$Domain$Crayfish$Subadult = {$: 1};
var $author$project$Domain$Crayfish$foldl = F3(
	function (f, acc, _v0) {
		var c = _v0;
		var states = F2(
			function (build, s) {
				return A2(
					$elm$core$Basics$composeR,
					A2(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 0),
						s.an),
					A2(
						$elm$core$Basics$composeR,
						A2(
							f,
							A2($author$project$Domain$Crayfish$Adult, build, 1),
							s.aq),
						A2(
							f,
							A2($author$project$Domain$Crayfish$Adult, build, 2),
							s.cr)));
			});
		return A3(
			states,
			1,
			c.cF,
			A3(
				states,
				0,
				c.cK,
				A3(
					f,
					$author$project$Domain$Crayfish$Subadult,
					c.cT,
					A3(f, $author$project$Domain$Crayfish$Juvenile, c.cC, acc))));
	});
var $author$project$Domain$Crayfish$sumWhere = function (keep) {
	return A2(
		$author$project$Domain$Crayfish$foldl,
		F3(
			function (cl, v, acc) {
				return keep(cl) ? (acc + v) : acc;
			}),
		0);
};
var $author$project$Domain$Crayfish$adultsTotal = $author$project$Domain$Crayfish$sumWhere($author$project$Domain$Crayfish$isAdult);
var $author$project$Domain$Crayfish$burrowed = $author$project$Domain$Crayfish$inState(1);
var $author$project$Domain$Crayfish$Census = $elm$core$Basics$identity;
var $author$project$Domain$Crayfish$map2 = F3(
	function (f, _v0, _v1) {
		var a = _v0;
		var b = _v1;
		var states = F3(
			function (build, x, y) {
				return {
					an: A3(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 0),
						x.an,
						y.an),
					cr: A3(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 2),
						x.cr,
						y.cr),
					aq: A3(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 1),
						x.aq,
						y.aq)
				};
			});
		return {
			cC: A3(f, $author$project$Domain$Crayfish$Juvenile, a.cC, b.cC),
			cF: A3(states, 1, a.cF, b.cF),
			cK: A3(states, 0, a.cK, b.cK),
			cT: A3(f, $author$project$Domain$Crayfish$Subadult, a.cT, b.cT)
		};
	});
var $author$project$Domain$Crayfish$add = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return a + b;
		}));
var $author$project$Domain$Crayfish$empty = function () {
	var none = {an: 0, cr: 0, aq: 0};
	return {cC: 0, cF: none, cK: none, cT: 0};
}();
var $author$project$Domain$Pond$waterTileCount = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Pond$chartOf,
	A2(
		$elm$core$Basics$composeR,
		function ($) {
			return $.d1;
		},
		$elm$core$Array$length));
var $author$project$Domain$Pond$waterCellAt = F2(
	function (site, k) {
		return ((k >= 0) && (_Utils_cmp(
			k,
			$author$project$Domain$Pond$waterTileCount(site)) < 0)) ? $elm$core$Maybe$Just(
			A2($author$project$Domain$Pond$WaterCell, site, k)) : $elm$core$Maybe$Nothing;
	});
var $author$project$Domain$WaterMap$foldl = F3(
	function (f, acc, _v0) {
		var site = _v0.a;
		var values = _v0.c;
		return A3(
			$elm$core$Array$foldl,
			F2(
				function (v, _v1) {
					var k = _v1.a;
					var a = _v1.b;
					var _v2 = A2($author$project$Domain$Pond$waterCellAt, site, k);
					if (!_v2.$) {
						var c = _v2.a;
						return _Utils_Tuple2(
							k + 1,
							A3(f, c, v, a));
					} else {
						return _Utils_Tuple2(k + 1, a);
					}
				}),
			_Utils_Tuple2(0, acc),
			values).b;
	});
var $author$project$Domain$World$crayfishCensus = function (w) {
	return A3(
		$author$project$Domain$WaterMap$foldl,
		F3(
			function (_v0, p, acc) {
				return A2($author$project$Domain$Crayfish$add, p.a, acc);
			}),
		$author$project$Domain$Crayfish$empty,
		w.n);
};
var $author$project$Domain$Crayfish$immature = $author$project$Domain$Crayfish$sumWhere(
	A2($elm$core$Basics$composeL, $elm$core$Basics$not, $author$project$Domain$Crayfish$isAdult));
var $author$project$Domain$Crayfish$total = $author$project$Domain$Crayfish$sumWhere(
	$elm$core$Basics$always(true));
var $author$project$Domain$World$crayfishTotals = function (w) {
	var sum = $author$project$Domain$World$crayfishCensus(w);
	return {
		an: $author$project$Domain$Crayfish$active(sum),
		hf: $author$project$Domain$Crayfish$adultsTotal(sum),
		hj: $author$project$Domain$Crayfish$burrowed(sum),
		en: $author$project$Domain$Crayfish$immature(sum),
		ci: $author$project$Domain$Crayfish$total(sum)
	};
};
var $author$project$Domain$Catches$Catches = $elm$core$Basics$identity;
var $author$project$Domain$Catches$empty = function () {
	var none = {ap: 0, aJ: $author$project$Domain$Crayfish$empty};
	return {bz: none, bF: none, bG: none, bI: none, bV: none, b1: none, cj: none};
}();
var $author$project$Domain$WaterDict$WaterDict = $elm$core$Basics$identity;
var $author$project$Domain$WaterDict$empty = $elm$core$Dict$empty;
var $author$project$Domain$World$emptyMark = {hq: '', gz: 0, iy: 0, iz: $elm$core$Maybe$Nothing, iQ: 0, iR: 0, fg: 0};
var $author$project$Domain$Crayfish$get = F2(
	function (cl, _v0) {
		var c = _v0;
		switch (cl.$) {
			case 0:
				return c.cC;
			case 1:
				return c.cT;
			default:
				if (!cl.a) {
					var _v2 = cl.a;
					var state = cl.b;
					return A2($author$project$Domain$Crayfish$getState, state, c.cK);
				} else {
					var _v3 = cl.a;
					var state = cl.b;
					return A2($author$project$Domain$Crayfish$getState, state, c.cF);
				}
		}
	});
var $author$project$Domain$Crayfish$setState = F3(
	function (state, v, s) {
		switch (state) {
			case 0:
				return _Utils_update(
					s,
					{an: v});
			case 1:
				return _Utils_update(
					s,
					{aq: v});
			default:
				return _Utils_update(
					s,
					{cr: v});
		}
	});
var $author$project$Domain$Crayfish$set = F3(
	function (cl, v, _v0) {
		var c = _v0;
		switch (cl.$) {
			case 0:
				return _Utils_update(
					c,
					{cC: v});
			case 1:
				return _Utils_update(
					c,
					{cT: v});
			default:
				if (!cl.a) {
					var _v2 = cl.a;
					var state = cl.b;
					return _Utils_update(
						c,
						{
							cK: A3($author$project$Domain$Crayfish$setState, state, v, c.cK)
						});
				} else {
					var _v3 = cl.a;
					var state = cl.b;
					return _Utils_update(
						c,
						{
							cF: A3($author$project$Domain$Crayfish$setState, state, v, c.cF)
						});
				}
		}
	});
var $author$project$Domain$Crayfish$update = F3(
	function (cl, f, c) {
		return A3(
			$author$project$Domain$Crayfish$set,
			cl,
			f(
				A2($author$project$Domain$Crayfish$get, cl, c)),
			c);
	});
var $author$project$Domain$Crayfish$fromList = A2(
	$elm$core$List$foldl,
	F2(
		function (_v0, acc) {
			var cl = _v0.a;
			var v = _v0.b;
			return A3(
				$author$project$Domain$Crayfish$update,
				cl,
				$elm$core$Basics$add(v),
				acc);
		}),
	$author$project$Domain$Crayfish$empty);
var $author$project$Domain$Natives$initial = function (room) {
	return {dh: 0, di: 80 * room, dn: 70 * room, dz: 40 * room, dC: 60 * room, dW: 150 * room, d2: 6 * room};
};
var $author$project$Domain$Water$Clarity = $elm$core$Basics$identity;
var $author$project$Domain$Water$initialClarity = {cS: 0, bc: 0.5};
var $author$project$Domain$Management$DigDays = 0;
var $author$project$Domain$Management$chargeSpec = function (charged) {
	return {cJ: 3, dQ: 2};
};
var $author$project$Domain$Management$full = function (charged) {
	return {
		b5: 0,
		aU: $author$project$Domain$Management$chargeSpec(charged).cJ
	};
};
var $author$project$Domain$Management$initialVolunteers = 3;
var $author$project$Domain$Management$initialCrew = {
	dg: $author$project$Domain$Management$full(0),
	fg: $author$project$Domain$Management$initialVolunteers
};
var $elm$random$Random$Seed = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$random$Random$next = function (_v0) {
	var state0 = _v0.a;
	var incr = _v0.b;
	return A2($elm$random$Random$Seed, ((state0 * 1664525) + incr) >>> 0, incr);
};
var $elm$random$Random$initialSeed = function (x) {
	var _v0 = $elm$random$Random$next(
		A2($elm$random$Random$Seed, 0, 1013904223));
	var state1 = _v0.a;
	var incr = _v0.b;
	var state2 = (state1 + x) >>> 0;
	return $elm$random$Random$next(
		A2($elm$random$Random$Seed, state2, incr));
};
var $author$project$Domain$WaterMap$WaterMap = F3(
	function (a, b, c) {
		return {$: 0, a: a, b: b, c: c};
	});
var $author$project$Domain$Pond$anyWaterCell = function (site) {
	return A2($author$project$Domain$Pond$WaterCell, site, 0);
};
var $author$project$Domain$WaterMap$initialize = F2(
	function (site, f) {
		return A3(
			$author$project$Domain$WaterMap$WaterMap,
			site,
			f(
				$author$project$Domain$Pond$anyWaterCell(site)),
			$elm$core$Array$fromList(
				A2(
					$elm$core$List$map,
					f,
					$author$project$Domain$Pond$waterCells(site))));
	});
var $author$project$Domain$Pond$ordinal = function (_v0) {
	var k = _v0.b;
	return k;
};
var $author$project$Domain$WaterDict$get = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Maybe$map,
			$elm$core$Tuple$second,
			A2(
				$elm$core$Dict$get,
				$author$project$Domain$Pond$ordinal(c),
				d));
	});
var $author$project$Domain$WaterDict$insert = F3(
	function (c, v, _v0) {
		var d = _v0;
		return A3(
			$elm$core$Dict$insert,
			$author$project$Domain$Pond$ordinal(c),
			_Utils_Tuple2(c, v),
			d);
	});
var $author$project$Domain$Pond$Exposed = {$: 1};
var $author$project$Domain$Water$drainDays = 5;
var $author$project$Domain$Pond$maxDrawdown = function (site) {
	if (!site) {
		return 1.4;
	} else {
		return 0.6;
	}
};
var $author$project$Domain$Water$refillDays = 25;
var $author$project$Domain$Water$drawdown = F2(
	function (site, regime) {
		switch (regime.$) {
			case 0:
				return 0;
			case 1:
				var d = regime.a;
				return ($author$project$Domain$Pond$maxDrawdown(site) * d) / $author$project$Domain$Water$drainDays;
			case 2:
				return $author$project$Domain$Pond$maxDrawdown(site);
			default:
				var d = regime.a;
				return $author$project$Domain$Pond$maxDrawdown(site) * (1 - (d / $author$project$Domain$Water$refillDays));
		}
	});
var $author$project$Domain$World$drawdownNow = function (w) {
	return A2($author$project$Domain$Water$drawdown, w.k, w.fh);
};
var $author$project$Domain$Pond$Submerged = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Pond$footing = F2(
	function (drawdown, t) {
		var d = t.by - drawdown;
		return (d <= 0.03) ? $author$project$Domain$Pond$Exposed : $author$project$Domain$Pond$Submerged(d);
	});
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$World$insideFence = F2(
	function (c, w) {
		return A2($elm$core$List$member, c, w.ae);
	});
var $elm$core$Dict$member = F2(
	function (key, dict) {
		var _v0 = A2($elm$core$Dict$get, key, dict);
		if (!_v0.$) {
			return true;
		} else {
			return false;
		}
	});
var $author$project$Domain$WaterDict$member = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$member,
			$author$project$Domain$Pond$ordinal(c),
			d);
	});
var $elm$core$List$minimum = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(
			A3($elm$core$List$foldl, $elm$core$Basics$min, x, xs));
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $elm$core$Basics$pow = _Basics_pow;
var $author$project$Domain$Trap$siting = function (_v0) {
	var shore = _v0.dV;
	var depth = _v0.fE;
	if (shore === 2) {
		return (depth < 0.5) ? 0.5 : ((depth < 1.0) ? 0.3 : 0.15);
	} else {
		return 1;
	}
};
var $elm$core$List$sortWith = _List_sortWith;
var $elm$core$Dict$foldl = F3(
	function (func, acc, dict) {
		foldl:
		while (true) {
			if (dict.$ === -2) {
				return acc;
			} else {
				var key = dict.b;
				var value = dict.c;
				var left = dict.d;
				var right = dict.e;
				var $temp$func = func,
					$temp$acc = A3(
					func,
					key,
					value,
					A3($elm$core$Dict$foldl, func, acc, left)),
					$temp$dict = right;
				func = $temp$func;
				acc = $temp$acc;
				dict = $temp$dict;
				continue foldl;
			}
		}
	});
var $author$project$Domain$WaterDict$foldl = F3(
	function (f, acc, _v0) {
		var d = _v0;
		return A3(
			$elm$core$Dict$foldl,
			F3(
				function (_v1, _v2, a) {
					var c = _v2.a;
					var v = _v2.b;
					return A3(f, c, v, a);
				}),
			acc,
			d);
	});
var $author$project$Domain$WaterDict$toList = A2(
	$elm$core$Basics$composeR,
	A2(
		$author$project$Domain$WaterDict$foldl,
		F3(
			function (c, v, acc) {
				return A2(
					$elm$core$List$cons,
					_Utils_Tuple2(c, v),
					acc);
			}),
		_List_Nil),
	$elm$core$List$reverse);
var $author$project$Domain$World$openSpot = function (w) {
	var placed = A2(
		$elm$core$List$map,
		A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $author$project$Domain$Pond$waterTile),
		$author$project$Domain$WaterDict$toList(w.iR));
	var distance = function (c) {
		var t = $author$project$Domain$Pond$waterTile(c);
		return A2(
			$elm$core$Maybe$withDefault,
			1000,
			$elm$core$List$minimum(
				A2(
					$elm$core$List$map,
					function (p) {
						return A2($elm$core$Basics$pow, p.cm - t.cm, 2) + A2($elm$core$Basics$pow, p.cn - t.cn, 2);
					},
					placed)));
	};
	var dd = $author$project$Domain$World$drawdownNow(w);
	var free = function (c) {
		return (!A2($author$project$Domain$WaterDict$member, c, w.iR)) && ((!A2($author$project$Domain$World$insideFence, c, w)) && (!_Utils_eq(
			A2(
				$author$project$Domain$Pond$footing,
				dd,
				$author$project$Domain$Pond$waterTile(c)),
			$author$project$Domain$Pond$Exposed)));
	};
	var siting = function (c) {
		var _v2 = A2(
			$author$project$Domain$Pond$footing,
			dd,
			$author$project$Domain$Pond$waterTile(c));
		if (!_v2.$) {
			var d = _v2.a;
			return $author$project$Domain$Trap$siting(
				{
					fE: d,
					dV: $author$project$Domain$Pond$waterTile(c).dV
				});
		} else {
			return 0;
		}
	};
	return A2(
		$elm$core$Maybe$map,
		$elm$core$Tuple$second,
		$elm$core$List$head(
			A2(
				$elm$core$List$sortWith,
				F2(
					function (_v0, _v1) {
						var a = _v0.a;
						var b = _v1.a;
						return A2($elm$core$Basics$compare, b, a);
					}),
				A2(
					$elm$core$List$map,
					function (c) {
						return _Utils_Tuple2(
							_Utils_Tuple2(
								siting(c),
								distance(c)),
							c);
					},
					A2(
						$elm$core$List$filter,
						free,
						$author$project$Domain$Pond$waterCells(w.k))))));
};
var $elm$core$Dict$getMin = function (dict) {
	getMin:
	while (true) {
		if ((dict.$ === -1) && (dict.d.$ === -1)) {
			var left = dict.d;
			var $temp$dict = left;
			dict = $temp$dict;
			continue getMin;
		} else {
			return dict;
		}
	}
};
var $elm$core$Dict$moveRedLeft = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.e.d.$ === -1) && (!dict.e.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var lLeft = _v1.d;
			var lRight = _v1.e;
			var _v2 = dict.e;
			var rClr = _v2.a;
			var rK = _v2.b;
			var rV = _v2.c;
			var rLeft = _v2.d;
			var _v3 = rLeft.a;
			var rlK = rLeft.b;
			var rlV = rLeft.c;
			var rlL = rLeft.d;
			var rlR = rLeft.e;
			var rRight = _v2.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				rlK,
				rlV,
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					rlL),
				A5($elm$core$Dict$RBNode_elm_builtin, 1, rK, rV, rlR, rRight));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v4 = dict.d;
			var lClr = _v4.a;
			var lK = _v4.b;
			var lV = _v4.c;
			var lLeft = _v4.d;
			var lRight = _v4.e;
			var _v5 = dict.e;
			var rClr = _v5.a;
			var rK = _v5.b;
			var rV = _v5.c;
			var rLeft = _v5.d;
			var rRight = _v5.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$moveRedRight = function (dict) {
	if (((dict.$ === -1) && (dict.d.$ === -1)) && (dict.e.$ === -1)) {
		if ((dict.d.d.$ === -1) && (!dict.d.d.a)) {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v1 = dict.d;
			var lClr = _v1.a;
			var lK = _v1.b;
			var lV = _v1.c;
			var _v2 = _v1.d;
			var _v3 = _v2.a;
			var llK = _v2.b;
			var llV = _v2.c;
			var llLeft = _v2.d;
			var llRight = _v2.e;
			var lRight = _v1.e;
			var _v4 = dict.e;
			var rClr = _v4.a;
			var rK = _v4.b;
			var rV = _v4.c;
			var rLeft = _v4.d;
			var rRight = _v4.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				0,
				lK,
				lV,
				A5($elm$core$Dict$RBNode_elm_builtin, 1, llK, llV, llLeft, llRight),
				A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					lRight,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight)));
		} else {
			var clr = dict.a;
			var k = dict.b;
			var v = dict.c;
			var _v5 = dict.d;
			var lClr = _v5.a;
			var lK = _v5.b;
			var lV = _v5.c;
			var lLeft = _v5.d;
			var lRight = _v5.e;
			var _v6 = dict.e;
			var rClr = _v6.a;
			var rK = _v6.b;
			var rV = _v6.c;
			var rLeft = _v6.d;
			var rRight = _v6.e;
			if (clr === 1) {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			} else {
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					1,
					k,
					v,
					A5($elm$core$Dict$RBNode_elm_builtin, 0, lK, lV, lLeft, lRight),
					A5($elm$core$Dict$RBNode_elm_builtin, 0, rK, rV, rLeft, rRight));
			}
		}
	} else {
		return dict;
	}
};
var $elm$core$Dict$removeHelpPrepEQGT = F7(
	function (targetKey, dict, color, key, value, left, right) {
		if ((left.$ === -1) && (!left.a)) {
			var _v1 = left.a;
			var lK = left.b;
			var lV = left.c;
			var lLeft = left.d;
			var lRight = left.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				lK,
				lV,
				lLeft,
				A5($elm$core$Dict$RBNode_elm_builtin, 0, key, value, lRight, right));
		} else {
			_v2$2:
			while (true) {
				if ((right.$ === -1) && (right.a === 1)) {
					if (right.d.$ === -1) {
						if (right.d.a === 1) {
							var _v3 = right.a;
							var _v4 = right.d;
							var _v5 = _v4.a;
							return $elm$core$Dict$moveRedRight(dict);
						} else {
							break _v2$2;
						}
					} else {
						var _v6 = right.a;
						var _v7 = right.d;
						return $elm$core$Dict$moveRedRight(dict);
					}
				} else {
					break _v2$2;
				}
			}
			return dict;
		}
	});
var $elm$core$Dict$removeMin = function (dict) {
	if ((dict.$ === -1) && (dict.d.$ === -1)) {
		var color = dict.a;
		var key = dict.b;
		var value = dict.c;
		var left = dict.d;
		var lColor = left.a;
		var lLeft = left.d;
		var right = dict.e;
		if (lColor === 1) {
			if ((lLeft.$ === -1) && (!lLeft.a)) {
				var _v3 = lLeft.a;
				return A5(
					$elm$core$Dict$RBNode_elm_builtin,
					color,
					key,
					value,
					$elm$core$Dict$removeMin(left),
					right);
			} else {
				var _v4 = $elm$core$Dict$moveRedLeft(dict);
				if (_v4.$ === -1) {
					var nColor = _v4.a;
					var nKey = _v4.b;
					var nValue = _v4.c;
					var nLeft = _v4.d;
					var nRight = _v4.e;
					return A5(
						$elm$core$Dict$balance,
						nColor,
						nKey,
						nValue,
						$elm$core$Dict$removeMin(nLeft),
						nRight);
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			}
		} else {
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				key,
				value,
				$elm$core$Dict$removeMin(left),
				right);
		}
	} else {
		return $elm$core$Dict$RBEmpty_elm_builtin;
	}
};
var $elm$core$Dict$removeHelp = F2(
	function (targetKey, dict) {
		if (dict.$ === -2) {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		} else {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_cmp(targetKey, key) < 0) {
				if ((left.$ === -1) && (left.a === 1)) {
					var _v4 = left.a;
					var lLeft = left.d;
					if ((lLeft.$ === -1) && (!lLeft.a)) {
						var _v6 = lLeft.a;
						return A5(
							$elm$core$Dict$RBNode_elm_builtin,
							color,
							key,
							value,
							A2($elm$core$Dict$removeHelp, targetKey, left),
							right);
					} else {
						var _v7 = $elm$core$Dict$moveRedLeft(dict);
						if (_v7.$ === -1) {
							var nColor = _v7.a;
							var nKey = _v7.b;
							var nValue = _v7.c;
							var nLeft = _v7.d;
							var nRight = _v7.e;
							return A5(
								$elm$core$Dict$balance,
								nColor,
								nKey,
								nValue,
								A2($elm$core$Dict$removeHelp, targetKey, nLeft),
								nRight);
						} else {
							return $elm$core$Dict$RBEmpty_elm_builtin;
						}
					}
				} else {
					return A5(
						$elm$core$Dict$RBNode_elm_builtin,
						color,
						key,
						value,
						A2($elm$core$Dict$removeHelp, targetKey, left),
						right);
				}
			} else {
				return A2(
					$elm$core$Dict$removeHelpEQGT,
					targetKey,
					A7($elm$core$Dict$removeHelpPrepEQGT, targetKey, dict, color, key, value, left, right));
			}
		}
	});
var $elm$core$Dict$removeHelpEQGT = F2(
	function (targetKey, dict) {
		if (dict.$ === -1) {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			if (_Utils_eq(targetKey, key)) {
				var _v1 = $elm$core$Dict$getMin(right);
				if (_v1.$ === -1) {
					var minKey = _v1.b;
					var minValue = _v1.c;
					return A5(
						$elm$core$Dict$balance,
						color,
						minKey,
						minValue,
						left,
						$elm$core$Dict$removeMin(right));
				} else {
					return $elm$core$Dict$RBEmpty_elm_builtin;
				}
			} else {
				return A5(
					$elm$core$Dict$balance,
					color,
					key,
					value,
					left,
					A2($elm$core$Dict$removeHelp, targetKey, right));
			}
		} else {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		}
	});
var $elm$core$Dict$remove = F2(
	function (key, dict) {
		var _v0 = A2($elm$core$Dict$removeHelp, key, dict);
		if ((_v0.$ === -1) && (!_v0.a)) {
			var _v1 = _v0.a;
			var k = _v0.b;
			var v = _v0.c;
			var l = _v0.d;
			var r = _v0.e;
			return A5($elm$core$Dict$RBNode_elm_builtin, 1, k, v, l, r);
		} else {
			var x = _v0;
			return x;
		}
	});
var $author$project$Domain$WaterDict$remove = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$remove,
			$author$project$Domain$Pond$ordinal(c),
			d);
	});
var $author$project$Domain$World$clearTraps = function (w) {
	var shift = F2(
		function (c, acc) {
			var _v0 = _Utils_Tuple2(
				A2($author$project$Domain$WaterDict$get, c, acc.iR),
				$author$project$Domain$World$openSpot(acc));
			if ((!_v0.a.$) && (!_v0.b.$)) {
				var trap = _v0.a.a;
				var to = _v0.b.a;
				return _Utils_update(
					acc,
					{
						iR: A3(
							$author$project$Domain$WaterDict$insert,
							to,
							trap,
							A2($author$project$Domain$WaterDict$remove, c, acc.iR))
					});
			} else {
				return acc;
			}
		});
	return A3($elm$core$List$foldl, shift, w, w.ae);
};
var $author$project$Domain$WaterMap$get = F2(
	function (c, _v0) {
		var fallback = _v0.b;
		var values = _v0.c;
		return A2(
			$elm$core$Maybe$withDefault,
			fallback,
			A2(
				$elm$core$Array$get,
				$author$project$Domain$Pond$ordinal(c),
				values));
	});
var $author$project$Domain$Pond$neighbors = function (_v0) {
	var site = _v0.a;
	var k = _v0.b;
	return A2(
		$elm$core$Maybe$withDefault,
		_List_Nil,
		A2(
			$elm$core$Array$get,
			k,
			$author$project$Domain$Pond$chartOf(site).eF));
};
var $author$project$Domain$Crayfish$map = F2(
	function (f, _v0) {
		var c = _v0;
		var states = F2(
			function (build, s) {
				return {
					an: A2(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 0),
						s.an),
					cr: A2(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 2),
						s.cr),
					aq: A2(
						f,
						A2($author$project$Domain$Crayfish$Adult, build, 1),
						s.aq)
				};
			});
		return {
			cC: A2(f, $author$project$Domain$Crayfish$Juvenile, c.cC),
			cF: A2(states, 1, c.cF),
			cK: A2(states, 0, c.cK),
			cT: A2(f, $author$project$Domain$Crayfish$Subadult, c.cT)
		};
	});
var $author$project$Domain$Crayfish$scale = function (k) {
	return $author$project$Domain$Crayfish$map(
		F2(
			function (_v0, v) {
				return k * v;
			}));
};
var $author$project$Domain$WaterMap$set = F3(
	function (c, v, _v0) {
		var site = _v0.a;
		var fallback = _v0.b;
		var values = _v0.c;
		return A3(
			$author$project$Domain$WaterMap$WaterMap,
			site,
			fallback,
			A3(
				$elm$core$Array$set,
				$author$project$Domain$Pond$ordinal(c),
				v,
				values));
	});
var $author$project$Domain$WaterMap$update = F3(
	function (c, f, m) {
		return A3(
			$author$project$Domain$WaterMap$set,
			c,
			f(
				A2($author$project$Domain$WaterMap$get, c, m)),
			m);
	});
var $author$project$Domain$World$keepOut = F3(
	function (site, fence, patches) {
		var outside = A2(
			$elm$core$List$filter,
			function (c) {
				return (!A2($elm$core$List$member, c, fence)) && A2(
					$elm$core$List$any,
					function (n) {
						return A2($elm$core$List$member, n, fence);
					},
					$author$project$Domain$Pond$neighbors(c));
			},
			$author$project$Domain$Pond$waterCells(site));
		var inside = A3(
			$elm$core$List$foldl,
			F2(
				function (c, acc) {
					return A2(
						$author$project$Domain$Crayfish$add,
						A2($author$project$Domain$WaterMap$get, c, patches).a,
						acc);
				}),
			$author$project$Domain$Crayfish$empty,
			fence);
		var share = A2(
			$author$project$Domain$Crayfish$scale,
			1 / A2(
				$elm$core$Basics$max,
				1,
				$elm$core$List$length(outside)),
			inside);
		return ($elm$core$List$isEmpty(fence) || $elm$core$List$isEmpty(outside)) ? patches : function (ps) {
			return A3(
				$elm$core$List$foldl,
				function (c) {
					return A2(
						$author$project$Domain$WaterMap$update,
						c,
						function (p) {
							return _Utils_update(
								p,
								{
									a: A2($author$project$Domain$Crayfish$add, share, p.a)
								});
						});
				},
				ps,
				outside);
		}(
			function (ps) {
				return A3(
					$elm$core$List$foldl,
					function (c) {
						return A2(
							$author$project$Domain$WaterMap$update,
							c,
							function (p) {
								return _Utils_update(
									p,
									{a: $author$project$Domain$Crayfish$empty});
							});
					},
					ps,
					fence);
			}(patches));
	});
var $author$project$Domain$Pond$plantCeiling = function (t) {
	return (t.by < 0.6) ? 1.0 : ((t.by < 1.1) ? 0.6 : 0.15);
};
var $author$project$Domain$Restoring$plantingAmount = 0.25;
var $author$project$Domain$Restoring$plotWidth = 6;
var $author$project$Domain$Restoring$plotDepth = 0.6;
var $author$project$Domain$Restoring$plotHeight = 4;
var $author$project$Domain$World$surveyPlots = function (site) {
	var plot = F2(
		function (x, y) {
			var cells = A2(
				$elm$core$List$concatMap,
				function (cy) {
					return A2(
						$elm$core$List$filterMap,
						function (cx) {
							return A2(
								$elm$core$Maybe$andThen,
								$author$project$Domain$Pond$water,
								A3($author$project$Domain$Pond$cellAt, site, cx, cy));
						},
						A2($elm$core$List$range, x, (x + $author$project$Domain$Restoring$plotWidth) - 1));
				},
				A2($elm$core$List$range, y, (y + $author$project$Domain$Restoring$plotHeight) - 1));
			return (_Utils_eq(
				$elm$core$List$length(cells),
				$author$project$Domain$Restoring$plotWidth * $author$project$Domain$Restoring$plotHeight) && A2(
				$elm$core$List$all,
				function (c) {
					return _Utils_cmp(
						$author$project$Domain$Pond$waterTile(c).by,
						$author$project$Domain$Restoring$plotDepth) < 0;
				},
				cells)) ? $elm$core$Maybe$Just(
				{aF: cells, cm: x, cn: y}) : $elm$core$Maybe$Nothing;
		});
	var across = function (y) {
		return A2(
			$elm$core$List$filterMap,
			function (x) {
				return A2(plot, x, y);
			},
			A2($elm$core$List$range, 0, $author$project$Domain$Pond$cols - $author$project$Domain$Restoring$plotWidth));
	};
	return A2(
		$elm$core$List$concatMap,
		across,
		A2($elm$core$List$range, 0, $author$project$Domain$Pond$rows - $author$project$Domain$Restoring$plotHeight));
};
var $author$project$Domain$World$terracePlots = $author$project$Domain$World$surveyPlots(1);
var $author$project$Domain$World$valleyPlots = $author$project$Domain$World$surveyPlots(0);
var $author$project$Domain$World$plots = function (site) {
	if (!site) {
		return $author$project$Domain$World$valleyPlots;
	} else {
		return $author$project$Domain$World$terracePlots;
	}
};
var $elm$core$List$sortBy = _List_sortBy;
var $author$project$Domain$World$buildFence = function (w) {
	var trapsIn = function (p) {
		return $elm$core$List$length(
			A2(
				$elm$core$List$filter,
				function (c) {
					return A2($author$project$Domain$WaterDict$member, c, w.iR);
				},
				p.aF));
	};
	var plant = function (c) {
		return A2(
			$author$project$Domain$WaterMap$update,
			c,
			function (p) {
				return _Utils_update(
					p,
					{
						eT: A2(
							$elm$core$Basics$max,
							p.eT,
							A2(
								$elm$core$Basics$min,
								$author$project$Domain$Pond$plantCeiling(
									$author$project$Domain$Pond$waterTile(c)),
								p.eT + $author$project$Domain$Restoring$plantingAmount))
					});
			});
	};
	var off = function (p) {
		return $elm$core$Basics$abs(((2 * p.cm) + $author$project$Domain$Restoring$plotWidth) - $author$project$Domain$Pond$cols);
	};
	var _v0 = $elm$core$List$head(
		A2(
			$elm$core$List$sortBy,
			function (p) {
				return _Utils_Tuple2(
					trapsIn(p),
					off(p));
			},
			$author$project$Domain$World$plots(w.k)));
	if (!_v0.$) {
		var best = _v0.a;
		return $author$project$Domain$World$clearTraps(
			_Utils_update(
				w,
				{
					ae: best.aF,
					n: A3(
						$author$project$Domain$World$keepOut,
						w.k,
						best.aF,
						A3($elm$core$List$foldl, plant, w.n, best.aF))
				}));
	} else {
		return w;
	}
};
var $author$project$Domain$Skill$CarpRelease = 18;
var $author$project$Domain$Skill$CrowdedCarp = 21;
var $author$project$Domain$Skill$ManyCarp = 20;
var $author$project$Domain$Skill$MoreCarp = 19;
var $author$project$Domain$Restoring$carpReleased = 3;
var $author$project$Domain$Skill$carp = function (skill) {
	return A2(
		$elm$core$List$member,
		skill,
		_List_fromArray(
			[18, 19, 20, 21])) ? $author$project$Domain$Restoring$carpReleased : 0;
};
var $author$project$Domain$Skill$people = function (skill) {
	switch (skill) {
		case 12:
			return 2;
		case 13:
			return 4;
		case 15:
			return 5;
		default:
			return 0;
	}
};
var $author$project$Domain$Management$CageTrap = 0;
var $author$project$Domain$Management$ContinuousTrap = 1;
var $author$project$Domain$Skill$TwinRooms = 11;
var $author$project$Domain$Management$conversionSet = 5;
var $author$project$Domain$Trap$kind = function (_v0) {
	var t = _v0;
	return t.bZ;
};
var $author$project$Domain$World$knows = F2(
	function (s, w) {
		return A2($elm$core$List$member, s, w.a4);
	});
var $author$project$Domain$World$patchAt = F2(
	function (c, w) {
		return A2($author$project$Domain$WaterMap$get, c, w.n);
	});
var $author$project$Domain$World$trapsPlaced = F2(
	function (kind, w) {
		return A3(
			$author$project$Domain$WaterDict$foldl,
			F3(
				function (_v0, t, n) {
					return _Utils_eq(
						$author$project$Domain$Trap$kind(t),
						kind) ? (n + 1) : n;
				}),
			0,
			w.iR);
	});
var $author$project$Domain$World$conversionTargets = function (w) {
	return A2(
		$elm$core$List$take,
		($author$project$Domain$Management$conversionSet * (A2($author$project$Domain$World$knows, 11, w) ? 1 : 0)) - A2($author$project$Domain$World$trapsPlaced, 1, w),
		A2(
			$elm$core$List$sortBy,
			function (_v1) {
				var c = _v1.a;
				return -$author$project$Domain$Crayfish$adultsTotal(
					A2($author$project$Domain$World$patchAt, c, w).a);
			},
			A2(
				$elm$core$List$filter,
				function (_v0) {
					var t = _v0.b;
					return !$author$project$Domain$Trap$kind(t);
				},
				$author$project$Domain$WaterDict$toList(w.iR))));
};
var $author$project$Domain$Skill$FinerMesh = 10;
var $author$project$Domain$Management$PlainGear = 0;
var $author$project$Domain$Management$StrongBait = 1;
var $author$project$Domain$Management$StrongBaitFineMesh = 2;
var $author$project$Domain$Skill$StrongerBait = 9;
var $author$project$Domain$World$gear = function (w) {
	return A2($author$project$Domain$World$knows, 10, w) ? 2 : (A2($author$project$Domain$World$knows, 9, w) ? 1 : 0);
};
var $elm$core$Dict$map = F2(
	function (func, dict) {
		if (dict.$ === -2) {
			return $elm$core$Dict$RBEmpty_elm_builtin;
		} else {
			var color = dict.a;
			var key = dict.b;
			var value = dict.c;
			var left = dict.d;
			var right = dict.e;
			return A5(
				$elm$core$Dict$RBNode_elm_builtin,
				color,
				key,
				A2(func, key, value),
				A2($elm$core$Dict$map, func, left),
				A2($elm$core$Dict$map, func, right));
		}
	});
var $author$project$Domain$WaterDict$map = F2(
	function (f, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$map,
			F2(
				function (_v1, _v2) {
					var c = _v2.a;
					var v = _v2.b;
					return _Utils_Tuple2(
						c,
						f(v));
				}),
			d);
	});
var $author$project$Domain$Trap$Trap = $elm$core$Basics$identity;
var $author$project$Domain$Trap$set = F2(
	function (gear, k) {
		return {dp: gear, bZ: k};
	});
var $author$project$Domain$World$placeCages = F2(
	function (n, w) {
		placeCages:
		while (true) {
			if (n <= 0) {
				return w;
			} else {
				var _v0 = $author$project$Domain$World$openSpot(w);
				if (!_v0.$) {
					var c = _v0.a;
					var $temp$n = n - 1,
						$temp$w = _Utils_update(
						w,
						{
							iR: A3(
								$author$project$Domain$WaterDict$insert,
								c,
								A2(
									$author$project$Domain$Trap$set,
									$author$project$Domain$World$gear(w),
									0),
								w.iR)
						});
					n = $temp$n;
					w = $temp$w;
					continue placeCages;
				} else {
					return w;
				}
			}
		}
	});
var $author$project$Domain$Trap$regear = F2(
	function (gear, _v0) {
		var t = _v0;
		return _Utils_update(
			t,
			{dp: gear});
	});
var $elm$core$Dict$sizeHelp = F2(
	function (n, dict) {
		sizeHelp:
		while (true) {
			if (dict.$ === -2) {
				return n;
			} else {
				var left = dict.d;
				var right = dict.e;
				var $temp$n = A2($elm$core$Dict$sizeHelp, n + 1, right),
					$temp$dict = left;
				n = $temp$n;
				dict = $temp$dict;
				continue sizeHelp;
			}
		}
	});
var $elm$core$Dict$size = function (dict) {
	return A2($elm$core$Dict$sizeHelp, 0, dict);
};
var $author$project$Domain$WaterDict$size = function (_v0) {
	var d = _v0;
	return $elm$core$Dict$size(d);
};
var $author$project$Domain$Management$cagesPerStep = 5;
var $author$project$Domain$Management$maxTraps = 4 * $author$project$Domain$Management$cagesPerStep;
var $author$project$Domain$Skill$cages = function (skill) {
	switch (skill) {
		case 5:
			return $author$project$Domain$Management$cagesPerStep;
		case 6:
			return 2 * $author$project$Domain$Management$cagesPerStep;
		case 7:
			return 3 * $author$project$Domain$Management$cagesPerStep;
		case 8:
			return $author$project$Domain$Management$maxTraps;
		default:
			return 0;
	}
};
var $elm$core$List$maximum = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(
			A3($elm$core$List$foldl, $elm$core$Basics$max, x, xs));
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$World$trapsOwned = function (w) {
	return A2(
		$elm$core$Maybe$withDefault,
		0,
		$elm$core$List$maximum(
			A2($elm$core$List$map, $author$project$Domain$Skill$cages, w.a4)));
};
var $author$project$Domain$Trap$upgrade = function (_v0) {
	var t = _v0;
	return _Utils_update(
		t,
		{bZ: 1});
};
var $author$project$Domain$World$readyTraps = function (w) {
	var placed = _Utils_eq(w.fh, $author$project$Domain$Water$Full) ? A2(
		$author$project$Domain$World$placeCages,
		$author$project$Domain$World$trapsOwned(w) - $author$project$Domain$WaterDict$size(w.iR),
		w) : w;
	var better = _Utils_update(
		placed,
		{
			iR: A2(
				$author$project$Domain$WaterDict$map,
				$author$project$Domain$Trap$regear(
					$author$project$Domain$World$gear(w)),
				placed.iR)
		});
	return _Utils_update(
		better,
		{
			iR: A3(
				$elm$core$List$foldl,
				function (_v0) {
					var c = _v0.a;
					var trap = _v0.b;
					return A2(
						$author$project$Domain$WaterDict$insert,
						c,
						$author$project$Domain$Trap$upgrade(trap));
				},
				better.iR,
				$author$project$Domain$World$conversionTargets(better))
		});
};
var $author$project$Domain$World$learn = F2(
	function (s, w) {
		var crew = w.ao;
		var known = _Utils_update(
			w,
			{
				ed: w.ed + $author$project$Domain$Skill$carp(s),
				ao: _Utils_update(
					crew,
					{
						fg: crew.fg + $author$project$Domain$Skill$people(s)
					}),
				a4: A2($elm$core$List$cons, s, w.a4)
			});
		switch (s) {
			case 5:
				return $author$project$Domain$World$readyTraps(known);
			case 6:
				return $author$project$Domain$World$readyTraps(known);
			case 7:
				return $author$project$Domain$World$readyTraps(known);
			case 8:
				return $author$project$Domain$World$readyTraps(known);
			case 9:
				return $author$project$Domain$World$readyTraps(known);
			case 10:
				return $author$project$Domain$World$readyTraps(known);
			case 11:
				return $author$project$Domain$World$readyTraps(known);
			case 16:
				return $author$project$Domain$World$buildFence(known);
			default:
				return known;
		}
	});
var $author$project$Domain$Crayfish$mateChance = function (pondAdults) {
	return (pondAdults < 1.5) ? 0 : ((pondAdults - 1) / pondAdults);
};
var $author$project$Domain$Crayfish$matedShare = function (pondAdults) {
	return 0.5 * $author$project$Domain$Crayfish$mateChance(pondAdults);
};
var $author$project$Domain$Disturbance$Disturbance = $elm$core$Basics$identity;
var $author$project$Domain$Disturbance$none = $author$project$Domain$WaterDict$empty;
var $author$project$Domain$WaterMap$sum = function (f) {
	return A2(
		$author$project$Domain$WaterMap$foldl,
		F3(
			function (_v0, v, acc) {
				return acc + f(v);
			}),
		0);
};
var $author$project$Domain$World$plantCover = function (w) {
	return A2(
		$author$project$Domain$WaterMap$sum,
		function ($) {
			return $.eT;
		},
		w.n) / $author$project$Domain$Pond$waterTileCount(w.k);
};
var $author$project$Domain$Skill$PopulationSurvey = 14;
var $author$project$Domain$Calendar$daysElapsed = function (_v0) {
	var d = _v0;
	return d;
};
var $author$project$Domain$Water$transparency = function (_v0) {
	var c = _v0;
	return 15 + (135 * A2($elm$core$Basics$pow, 1 - c.bc, 1.5));
};
var $author$project$Domain$World$transparency = function (w) {
	return $author$project$Domain$Water$transparency(w.aG);
};
var $author$project$Domain$World$recordSnapshot = function (w) {
	var census = $author$project$Domain$World$crayfishCensus(w);
	return _Utils_update(
		w,
		{
			a3: A2(
				$elm$core$List$cons,
				{
					ed: w.ed,
					da: w.da,
					a: census,
					a0: $author$project$Domain$Calendar$daysElapsed(w.hq),
					ic: w.ic,
					gz: $author$project$Domain$World$plantCover(w),
					gZ: A2($author$project$Domain$World$knows, 14, w),
					iQ: $author$project$Domain$World$transparency(w)
				},
				w.a3)
		});
};
var $author$project$Domain$Pond$roominess = function (site) {
	return $author$project$Domain$Pond$waterTileCount(site) / $author$project$Domain$Pond$waterTileCount(0);
};
var $author$project$Domain$Report$approximate = function (x) {
	var unit = function (n) {
		return (n < 100) ? 1 : (10 * unit(n / 10));
	};
	return $elm$core$Basics$round(
		x / unit(x)) * $elm$core$Basics$round(
		unit(x));
};
var $author$project$Domain$World$estimate = function (w) {
	return A2($author$project$Domain$World$knows, 14, w) ? A2(
		$elm$core$Maybe$map,
		function ($) {
			return $.a;
		},
		$elm$core$List$head(w.a3)) : $elm$core$Maybe$Nothing;
};
var $author$project$Domain$Calendar$startOffset = 120;
var $author$project$Domain$Calendar$dayOfYear = function (_v0) {
	var d = _v0;
	return A2($elm$core$Basics$modBy, 365, d + $author$project$Domain$Calendar$startOffset);
};
var $author$project$Domain$Calendar$monthStarts = _List_fromArray(
	[0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]);
var $author$project$Domain$Calendar$month = function (date) {
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	return $elm$core$List$length(
		A2(
			$elm$core$List$filter,
			function (s) {
				return _Utils_cmp(s, doy) < 1;
			},
			$author$project$Domain$Calendar$monthStarts));
};
var $author$project$Domain$Calendar$dayOfMonth = function (date) {
	var m = $author$project$Domain$Calendar$month(date);
	var monthStart = A2(
		$elm$core$Maybe$withDefault,
		0,
		$elm$core$List$head(
			A2($elm$core$List$drop, m - 1, $author$project$Domain$Calendar$monthStarts)));
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	return (doy - monthStart) + 1;
};
var $author$project$Domain$Calendar$formatDay = function (date) {
	return $elm$core$String$fromInt(
		$author$project$Domain$Calendar$month(date)) + ('月' + ($elm$core$String$fromInt(
		$author$project$Domain$Calendar$dayOfMonth(date)) + '日'));
};
var $author$project$Domain$Natives$DivingBeetle = 3;
var $author$project$Domain$Natives$Dragonfly = 5;
var $author$project$Domain$Natives$Funa = 1;
var $author$project$Domain$Natives$Loach = 2;
var $author$project$Domain$Natives$Medaka = 0;
var $author$project$Domain$Natives$Snail = 6;
var $author$project$Domain$Natives$WaterScorpion = 4;
var $author$project$Domain$Natives$all = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6]);
var $author$project$Domain$Natives$get = F2(
	function (n, ns) {
		switch (n) {
			case 0:
				return ns.dC;
			case 1:
				return ns.dn;
			case 2:
				return ns.dz;
			case 3:
				return ns.dh;
			case 4:
				return ns.d2;
			case 5:
				return ns.di;
			default:
				return ns.dW;
		}
	});
var $author$project$Domain$World$room = function (w) {
	return $author$project$Domain$Pond$roominess(w.k);
};
var $author$project$Domain$Natives$target = F2(
	function (room, n) {
		var inValleyPond = function () {
			switch (n) {
				case 0:
					return 300;
				case 1:
					return 150;
				case 2:
					return 150;
				case 3:
					return 6;
				case 4:
					return 20;
				case 5:
					return 1000;
				default:
					return 600;
			}
		}();
		return $elm$core$Basics$ceiling(inValleyPond * room);
	});
var $author$project$Domain$World$recovery = function (w) {
	var part = F3(
		function (from, to, now) {
			return A3(
				$elm$core$Basics$clamp,
				0,
				1,
				(now - from) / A2($elm$core$Basics$max, 0.0001, to - from));
		});
	var natives = $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (n) {
				return A3(
					part,
					A2(
						$author$project$Domain$Natives$get,
						n,
						$author$project$Domain$Natives$initial(
							$author$project$Domain$World$room(w))),
					A2(
						$author$project$Domain$Natives$target,
						$author$project$Domain$World$room(w),
						n),
					A2($author$project$Domain$Natives$get, n, w.ic));
			},
			$author$project$Domain$Natives$all));
	return ((A3(
		part,
		w.dX,
		0.35,
		$author$project$Domain$World$plantCover(w)) + natives) + (2 * A3(
		part,
		60,
		120,
		$author$project$Domain$World$transparency(w)))) / (3 + $elm$core$List$length($author$project$Domain$Natives$all));
};
var $author$project$Domain$World$markNow = function (w) {
	return {
		hq: $author$project$Domain$Calendar$formatDay(w.hq),
		gz: $elm$core$Basics$round(
			$author$project$Domain$World$plantCover(w) * 100),
		iy: $elm$core$Basics$round(
			$author$project$Domain$World$recovery(w) * 100),
		iz: A2(
			$elm$core$Maybe$map,
			A2($elm$core$Basics$composeR, $author$project$Domain$Crayfish$total, $author$project$Domain$Report$approximate),
			$author$project$Domain$World$estimate(w)),
		iQ: $elm$core$Basics$round(
			$author$project$Domain$World$transparency(w)),
		iR: $author$project$Domain$WaterDict$size(w.iR),
		fg: w.ao.fg
	};
};
var $author$project$Domain$World$seasonStartOf = function (w) {
	return {
		hf: $author$project$Domain$World$crayfishTotals(w).hf,
		da: w.da,
		a0: $author$project$Domain$Calendar$daysElapsed(w.hq),
		dA: $author$project$Domain$World$markNow(w),
		ic: w.ic,
		gz: $author$project$Domain$World$plantCover(w)
	};
};
var $author$project$Domain$Calendar$Date = $elm$core$Basics$identity;
var $author$project$Domain$Calendar$start = 0;
var $author$project$Domain$Story$BroodReleased = {$: 7};
var $author$project$Domain$Catches$ByTrap = 4;
var $author$project$Domain$Story$NativeReturned = function (a) {
	return {$: 19, a: a};
};
var $author$project$Domain$Story$SeedBankSprouts = {$: 12};
var $author$project$Domain$Crayfish$activity = function (temperature) {
	return (temperature < 8) ? 0.03 : ((temperature < 20) ? (0.03 + ((0.97 * (temperature - 8)) / 12)) : ((temperature <= 30) ? 1 : A2($elm$core$Basics$max, 0.5, 1 - ((temperature - 30) * 0.12))));
};
var $author$project$Domain$Water$Draining = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Water$Dry = function (a) {
	return {$: 2, a: a};
};
var $author$project$Domain$Water$DryReached = 0;
var $author$project$Domain$Water$RefillComplete = 1;
var $author$project$Domain$Water$Refilling = function (a) {
	return {$: 3, a: a};
};
var $author$project$Domain$Water$dryDays = 21;
var $author$project$Domain$Water$advance = function (regime) {
	switch (regime.$) {
		case 0:
			return _Utils_Tuple2($author$project$Domain$Water$Full, $elm$core$Maybe$Nothing);
		case 1:
			var d = regime.a;
			return (_Utils_cmp(d + 1, $author$project$Domain$Water$drainDays) > -1) ? _Utils_Tuple2(
				$author$project$Domain$Water$Dry(0),
				$elm$core$Maybe$Just(0)) : _Utils_Tuple2(
				$author$project$Domain$Water$Draining(d + 1),
				$elm$core$Maybe$Nothing);
		case 2:
			var d = regime.a;
			return (_Utils_cmp(d + 1, $author$project$Domain$Water$dryDays) > -1) ? _Utils_Tuple2(
				$author$project$Domain$Water$Refilling(0),
				$elm$core$Maybe$Nothing) : _Utils_Tuple2(
				$author$project$Domain$Water$Dry(d + 1),
				$elm$core$Maybe$Nothing);
		default:
			var d = regime.a;
			return (_Utils_cmp(d + 1, $author$project$Domain$Water$refillDays) > -1) ? _Utils_Tuple2(
				$author$project$Domain$Water$Full,
				$elm$core$Maybe$Just(1)) : _Utils_Tuple2(
				$author$project$Domain$Water$Refilling(d + 1),
				$elm$core$Maybe$Nothing);
	}
};
var $author$project$Domain$Pond$bearing = function (wc) {
	var _v0 = $author$project$Domain$Pond$cellOf(wc);
	var site = _v0.a;
	var i = _v0.b;
	var centroid = $author$project$Domain$Pond$chartOf(site).ee;
	var a = A2(
		$elm$core$Basics$atan2,
		((i / $author$project$Domain$Pond$cols) | 0) - centroid.cn,
		A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i) - centroid.cm);
	return (a < 0) ? (a + (2 * $elm$core$Basics$pi)) : a;
};
var $author$project$Domain$Crayfish$broodSuccess = 0.4;
var $author$project$Domain$Crayfish$brooding = $author$project$Domain$Crayfish$inState(2);
var $author$project$Domain$Crayfish$broodDegreeDays = 1000;
var $author$project$Domain$Crayfish$firstRelease = 253;
var $author$project$Domain$Crayfish$spawnWindows = _List_fromArray(
	[
		{bk: 205, gP: 1, ch: 300}
	]);
var $author$project$Domain$Crayfish$broodingEnds = F2(
	function (doy, temperature) {
		return A2(
			$elm$core$List$any,
			function (w) {
				return (_Utils_cmp(doy, w.bk) > -1) && (_Utils_cmp(doy, $author$project$Domain$Crayfish$firstRelease) < 0);
			},
			$author$project$Domain$Crayfish$spawnWindows) ? 0 : A3(
			$elm$core$Basics$clamp,
			0,
			0.4,
			A2($elm$core$Basics$max, 0, temperature) / $author$project$Domain$Crayfish$broodDegreeDays);
	});
var $author$project$Domain$Crayfish$spawnRate = function (doy) {
	return $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (w) {
				return w.gP / ((w.ch - w.bk) + 1);
			},
			A2(
				$elm$core$List$filter,
				function (w) {
					return (_Utils_cmp(doy, w.bk) > -1) && (_Utils_cmp(doy, w.ch) < 1);
				},
				$author$project$Domain$Crayfish$spawnWindows)));
};
var $author$project$Domain$Crayfish$brood = F3(
	function (h, _v0, c) {
		var mated = _v0.h8;
		var gathering = _v0.hN;
		var spawning = ((h.dV === 2) || _Utils_eq(h.bS, $author$project$Domain$Pond$Exposed)) ? 0 : A2(
			$elm$core$Basics$min,
			0.5,
			(mated * gathering) * $author$project$Domain$Crayfish$spawnRate(h.eh));
		var ending = A2($author$project$Domain$Crayfish$broodingEnds, h.eh, h.cf);
		var turn = function (build) {
			var roaming = A2(
				$author$project$Domain$Crayfish$get,
				A2($author$project$Domain$Crayfish$Adult, build, 0),
				c);
			var hiding = A2(
				$author$project$Domain$Crayfish$get,
				A2($author$project$Domain$Crayfish$Adult, build, 1),
				c);
			var carrying = A2(
				$author$project$Domain$Crayfish$get,
				A2($author$project$Domain$Crayfish$Adult, build, 2),
				c);
			return A2(
				$elm$core$Basics$composeR,
				A2(
					$author$project$Domain$Crayfish$set,
					A2($author$project$Domain$Crayfish$Adult, build, 0),
					roaming * (1 - spawning)),
				A2(
					$elm$core$Basics$composeR,
					A2(
						$author$project$Domain$Crayfish$set,
						A2($author$project$Domain$Crayfish$Adult, build, 1),
						(hiding * (1 - spawning)) + (carrying * ending)),
					A2(
						$author$project$Domain$Crayfish$set,
						A2($author$project$Domain$Crayfish$Adult, build, 2),
						(carrying * (1 - ending)) + ((roaming + hiding) * spawning))));
		};
		return _Utils_Tuple2(
			A2(
				turn,
				1,
				A2(turn, 0, c)),
			($author$project$Domain$Crayfish$brooding(c) * ending) * $author$project$Domain$Crayfish$broodSuccess);
	});
var $author$project$Domain$Crayfish$burrow = F2(
	function (h, c) {
		var rateOut = function () {
			var _v1 = h.bS;
			if (_v1.$ === 1) {
				return 0;
			} else {
				return ((h.cf >= 13) && (!h.bI)) ? (0.08 * h.d4) : 0;
			}
		}();
		var nearBank = h.dV !== 2;
		var drying = function () {
			var _v0 = h.bS;
			if (_v0.$ === 1) {
				return nearBank ? 0.35 : 0.15;
			} else {
				var depth = _v0.a;
				return (h.bI && (depth < 0.3)) ? 0.08 : 0;
			}
		}();
		var coldness = (h.cf < 10) ? 0.06 : ((h.cf < 13) ? 0.02 : 0);
		var bankFactor = nearBank ? 1 : 0.5;
		var rateIn = A2($elm$core$Basics$min, 0.9, (coldness * bankFactor) + drying);
		var move = F2(
			function (build, c_) {
				var goingIn = A2(
					$author$project$Domain$Crayfish$get,
					A2($author$project$Domain$Crayfish$Adult, build, 0),
					c_) * rateIn;
				var comingOut = A2(
					$author$project$Domain$Crayfish$get,
					A2($author$project$Domain$Crayfish$Adult, build, 1),
					c_) * rateOut;
				return A3(
					$author$project$Domain$Crayfish$update,
					A2($author$project$Domain$Crayfish$Adult, build, 1),
					function (v) {
						return (v + goingIn) - comingOut;
					},
					A3(
						$author$project$Domain$Crayfish$update,
						A2($author$project$Domain$Crayfish$Adult, build, 0),
						function (v) {
							return (v - goingIn) + comingOut;
						},
						c_));
			});
		return A2(
			move,
			1,
			A2(move, 0, c));
	});
var $author$project$Domain$World$carpCrowd = function (w) {
	return w.ed / $author$project$Domain$World$room(w);
};
var $author$project$Domain$Water$consolidate = function (_v0) {
	var c = _v0;
	return _Utils_update(
		c,
		{cS: 1});
};
var $author$project$Domain$World$crayfishDensity = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return (t.an + (0.3 * t.en)) / $author$project$Domain$Pond$waterTileCount(w.k);
};
var $author$project$Domain$Crayfish$growthDays = {g1: 15, g2: 180, g3: 30};
var $author$project$Domain$Crayfish$preyFactor = {cC: 0.9, cT: 0.4};
var $author$project$Domain$Crayfish$demography = F2(
	function (h, c) {
		var youngHere = $author$project$Domain$Crayfish$immature(c);
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (h.cf - 15) / 10);
		var toSubadult = (A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Juvenile, c) * warmth) / $author$project$Domain$Crayfish$growthDays.g3;
		var toLarge = (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 0, 0),
			c) * warmth) / $author$project$Domain$Crayfish$growthDays.g2;
		var toAdult = (A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Subadult, c) * warmth) / $author$project$Domain$Crayfish$growthDays.g1;
		var submerged = function () {
			var _v10 = h.bS;
			if (_v10.$ === 1) {
				return false;
			} else {
				return true;
			}
		}();
		var refuge = 1 + (4 * h.eT);
		var growing = function (cl) {
			_v5$4:
			while (true) {
				switch (cl.$) {
					case 0:
						return -toSubadult;
					case 1:
						return toSubadult - toAdult;
					default:
						if (!cl.a) {
							if (!cl.b) {
								var _v6 = cl.a;
								var _v7 = cl.b;
								return toAdult - toLarge;
							} else {
								break _v5$4;
							}
						} else {
							if (!cl.b) {
								var _v8 = cl.a;
								var _v9 = cl.b;
								return toLarge;
							} else {
								break _v5$4;
							}
						}
				}
			}
			return 0;
		};
		var burrowMortality = 0.0006 + function () {
			var _v4 = h.bS;
			if (_v4.$ === 1) {
				return (h.dV === 2) ? 0.012 : 0.002;
			} else {
				return 0;
			}
		}();
		var adultsHere = $author$project$Domain$Crayfish$adultsTotal(c);
		var act = h.d4;
		var broodingMortality = burrowMortality + ((0.0004 * act) * adultsHere);
		var foodShortage = (0.0012 * act) / ((1 + (3 * h.eT)) + ((0.15 * youngHere) / (adultsHere + 1)));
		var adultMortality = (((0.0011 + ((0.0004 * act) * adultsHere)) + foodShortage) + ((0.0004 * act) * h.ed)) + (submerged ? 0 : 0.06);
		var immatureMortality = function (prey) {
			return ((((0.003 + (0.008 * act)) + ((((0.006 * act) * adultsHere) / refuge) * prey)) + (((0.0006 * act) * youngHere) / refuge)) + (((0.004 * act) * h.ed) * prey)) + (submerged ? 0 : 0.25);
		};
		var dying = function (cl) {
			return A2($author$project$Domain$Crayfish$get, cl, c) * A2(
				$elm$core$Basics$min,
				1,
				function () {
					switch (cl.$) {
						case 0:
							return immatureMortality($author$project$Domain$Crayfish$preyFactor.cC);
						case 1:
							return immatureMortality($author$project$Domain$Crayfish$preyFactor.cT);
						default:
							switch (cl.b) {
								case 0:
									var _v1 = cl.b;
									return adultMortality;
								case 1:
									var _v2 = cl.b;
									return burrowMortality;
								default:
									var _v3 = cl.b;
									return broodingMortality;
							}
					}
				}());
		};
		return A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return A2(
						$elm$core$Basics$max,
						0,
						(v + growing(cl)) - dying(cl));
				}),
			c);
	});
var $author$project$Domain$Water$light = F2(
	function (_v0, foot) {
		var c = _v0;
		if (!foot.$) {
			var d = foot.a;
			return A3($elm$core$Basics$clamp, 0.05, 1, 1 - (c.bc * (0.4 + (0.9 * d))));
		} else {
			return 1;
		}
	});
var $author$project$Domain$World$growPlant = F9(
	function (temperature, act, seeds, fenced, carp, clarity, t, foot, p) {
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (temperature - 12) / 10);
		var v = p.eT;
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		var carpDamage = ((0.0012 * carp) * act) * v;
		var c = p.a;
		var grazing = fenced ? 0 : ((((0.006 * act) * ($author$project$Domain$Crayfish$active(c) + (0.25 * $author$project$Domain$Crayfish$immature(c)))) * v) / (v + 0.05));
		if (foot.$ === 1) {
			return A2($elm$core$Basics$max, 0, v - (0.01 * v));
		} else {
			var growth = A2($author$project$Domain$Water$light, clarity, foot) * ((((0.035 * warmth) * v) * (1 - (v / ceiling))) + (((0.0006 + seeds) * warmth) * ceiling));
			var dieBack = (temperature < 10) ? (0.003 * v) : 0;
			return A3($elm$core$Basics$clamp, 0, ceiling, (((v + growth) - grazing) - carpDamage) - dieBack);
		}
	});
var $elm$core$Elm$JsArray$indexedMap = _JsArray_indexedMap;
var $elm$core$Array$indexedMap = F2(
	function (func, _v0) {
		var len = _v0.a;
		var tree = _v0.c;
		var tail = _v0.d;
		var initialBuilder = {
			H: _List_Nil,
			s: 0,
			w: A3(
				$elm$core$Elm$JsArray$indexedMap,
				func,
				$elm$core$Array$tailIndex(len),
				tail)
		};
		var helper = F2(
			function (node, builder) {
				if (!node.$) {
					var subTree = node.a;
					return A3($elm$core$Elm$JsArray$foldl, helper, builder, subTree);
				} else {
					var leaf = node.a;
					var offset = builder.s * $elm$core$Array$branchFactor;
					var mappedLeaf = $elm$core$Array$Leaf(
						A3($elm$core$Elm$JsArray$indexedMap, func, offset, leaf));
					return {
						H: A2($elm$core$List$cons, mappedLeaf, builder.H),
						s: builder.s + 1,
						w: builder.w
					};
				}
			});
		return A2(
			$elm$core$Array$builderToArray,
			true,
			A3($elm$core$Elm$JsArray$foldl, helper, initialBuilder, tree));
	});
var $author$project$Domain$WaterMap$indexedMap = F2(
	function (f, _v0) {
		var site = _v0.a;
		var fallback = _v0.b;
		var values = _v0.c;
		return A3(
			$author$project$Domain$WaterMap$WaterMap,
			site,
			A2(
				f,
				$author$project$Domain$Pond$anyWaterCell(site),
				fallback),
			A2(
				$elm$core$Array$indexedMap,
				F2(
					function (k, v) {
						var _v1 = A2($author$project$Domain$Pond$waterCellAt, site, k);
						if (!_v1.$) {
							var c = _v1.a;
							return A2(f, c, v);
						} else {
							return A2(
								f,
								$author$project$Domain$Pond$anyWaterCell(site),
								v);
						}
					}),
				values));
	});
var $author$project$Domain$Water$isLowered = function (regime) {
	switch (regime.$) {
		case 1:
			return true;
		case 2:
			return true;
		default:
			return false;
	}
};
var $author$project$Domain$Catches$ByDraining = 6;
var $author$project$Domain$Story$KaiboriHarvest = function (a) {
	return {$: 11, a: a};
};
var $author$project$Domain$Crayfish$Unbiased = 0;
var $author$project$Domain$Crayfish$broodingCatch = 0.3;
var $author$project$Domain$Crayfish$buildFactor = F2(
	function (bias, build) {
		var _v0 = _Utils_Tuple2(bias, build);
		if ((_v0.a === 2) && (!_v0.b)) {
			var _v1 = _v0.a;
			var _v2 = _v0.b;
			return 0.03;
		} else {
			return 1;
		}
	});
var $author$project$Domain$Crayfish$catchRate = F3(
	function (bias, eff, cl) {
		switch (cl.$) {
			case 0:
				return eff.cC * function () {
					switch (bias) {
						case 0:
							return 1;
						case 1:
							return 0.6;
						default:
							return 0.25;
					}
				}();
			case 1:
				return eff.cC * function () {
					switch (bias) {
						case 0:
							return 1;
						case 1:
							return 1.5;
						default:
							return 2.5;
					}
				}();
			default:
				switch (cl.b) {
					case 0:
						var build = cl.a;
						var _v3 = cl.b;
						return eff.fp * A2($author$project$Domain$Crayfish$buildFactor, bias, build);
					case 1:
						var _v4 = cl.b;
						return 0;
					default:
						var build = cl.a;
						var _v5 = cl.b;
						return (eff.fp * A2($author$project$Domain$Crayfish$buildFactor, bias, build)) * $author$project$Domain$Crayfish$broodingCatch;
				}
		}
	});
var $author$project$Domain$WaterMap$map = F2(
	function (f, _v0) {
		var site = _v0.a;
		var fallback = _v0.b;
		var values = _v0.c;
		return A3(
			$author$project$Domain$WaterMap$WaterMap,
			site,
			f(fallback),
			A2($elm$core$Array$map, f, values));
	});
var $author$project$Domain$World$mapWaterWithCatch = F2(
	function (f, patches) {
		var pairs = A2(
			$author$project$Domain$WaterMap$indexedMap,
			F2(
				function (c, p) {
					return A2(
						f,
						$author$project$Domain$Pond$waterTile(c),
						p);
				}),
			patches);
		return _Utils_Tuple2(
			A2($author$project$Domain$WaterMap$map, $elm$core$Tuple$first, pairs),
			A3(
				$author$project$Domain$WaterMap$foldl,
				F3(
					function (_v0, _v1, acc) {
						var caught = _v1.b;
						return A2($author$project$Domain$Crayfish$add, caught, acc);
					}),
				$author$project$Domain$Crayfish$empty,
				pairs));
	});
var $author$project$Domain$Catches$record = F3(
	function (means, caught, _v0) {
		var c = _v0;
		var more = function (e) {
			return {
				ap: e.ap + 1,
				aJ: A2($author$project$Domain$Crayfish$add, e.aJ, caught)
			};
		};
		switch (means) {
			case 0:
				return _Utils_update(
					c,
					{
						bV: more(c.bV)
					});
			case 1:
				return _Utils_update(
					c,
					{
						b1: more(c.b1)
					});
			case 2:
				return _Utils_update(
					c,
					{
						bz: more(c.bz)
					});
			case 3:
				return _Utils_update(
					c,
					{
						bG: more(c.bG)
					});
			case 4:
				return _Utils_update(
					c,
					{
						cj: more(c.cj)
					});
			case 5:
				return _Utils_update(
					c,
					{
						bF: more(c.bF)
					});
			default:
				return _Utils_update(
					c,
					{
						bI: more(c.bI)
					});
		}
	});
var $author$project$Domain$Natives$set = F3(
	function (n, v, ns) {
		switch (n) {
			case 0:
				return _Utils_update(
					ns,
					{dC: v});
			case 1:
				return _Utils_update(
					ns,
					{dn: v});
			case 2:
				return _Utils_update(
					ns,
					{dz: v});
			case 3:
				return _Utils_update(
					ns,
					{dh: v});
			case 4:
				return _Utils_update(
					ns,
					{d2: v});
			case 5:
				return _Utils_update(
					ns,
					{di: v});
			default:
				return _Utils_update(
					ns,
					{dW: v});
		}
	});
var $author$project$Domain$Crayfish$sub = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return A2($elm$core$Basics$max, 0, a - b);
		}));
var $author$project$Domain$World$kaiboriHarvest = function (w) {
	var natives = A3(
		$elm$core$List$foldl,
		F2(
			function (n, ns) {
				var survival = function () {
					switch (n) {
						case 5:
							return 0.6;
						case 6:
							return 0.75;
						case 3:
							return 0.85;
						case 4:
							return 0.85;
						default:
							return 0.92;
					}
				}();
				return A3(
					$author$project$Domain$Natives$set,
					n,
					A2($author$project$Domain$Natives$get, n, ns) * survival,
					ns);
			}),
		w.ic,
		$author$project$Domain$Natives$all);
	var dd = A2($author$project$Domain$Water$drawdown, w.k, w.fh);
	var results = A2(
		$author$project$Domain$World$mapWaterWithCatch,
		F2(
			function (t, p) {
				var eff = function () {
					var _v1 = A2($author$project$Domain$Pond$footing, dd, t);
					if (_v1.$ === 1) {
						return 0.6;
					} else {
						return 0.8;
					}
				}();
				var c = p.a;
				var caughtHere = A2(
					$author$project$Domain$Crayfish$map,
					F2(
						function (cl, v) {
							return v * A3(
								$author$project$Domain$Crayfish$catchRate,
								0,
								{fp: eff, cC: eff},
								cl);
						}),
					c);
				return _Utils_Tuple2(
					_Utils_update(
						p,
						{
							a: A2($author$project$Domain$Crayfish$sub, c, caughtHere)
						}),
					caughtHere);
			}),
		w.n);
	var _v0 = results;
	var patches = _v0.a;
	var harvested = _v0.b;
	var w_ = _Utils_update(
		w,
		{
			ed: 0,
			da: A3($author$project$Domain$Catches$record, 6, harvested, w.da),
			ic: natives,
			n: patches
		});
	return _Utils_Tuple2(
		w_,
		_List_fromArray(
			[
				$author$project$Domain$Story$KaiboriHarvest(
				{
					ed: w.ed,
					da: $elm$core$Basics$round(
						$author$project$Domain$Crayfish$total(harvested)),
					fO: $author$project$Domain$World$crayfishTotals(w_).ci >= 1,
					gW: $elm$core$Basics$round(w.bY),
					iR: $author$project$Domain$WaterDict$size(w.iR)
				})
			]));
};
var $elm$core$Tuple$mapSecond = F2(
	function (func, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		return _Utils_Tuple2(
			x,
			func(y));
	});
var $author$project$Domain$World$mapWater = function (f) {
	return $author$project$Domain$WaterMap$indexedMap(
		F2(
			function (c, p) {
				return A2(
					f,
					$author$project$Domain$Pond$waterTile(c),
					p);
			}));
};
var $author$project$Domain$Crayfish$matingSeasonEnd = 200;
var $author$project$Domain$Crayfish$allClasses = _Utils_ap(
	_List_fromArray(
		[$author$project$Domain$Crayfish$Juvenile, $author$project$Domain$Crayfish$Subadult]),
	A2(
		$elm$core$List$concatMap,
		function (build) {
			return A2(
				$elm$core$List$map,
				$author$project$Domain$Crayfish$Adult(build),
				_List_fromArray(
					[1, 0, 2]));
		},
		_List_fromArray(
			[0, 1])));
var $author$project$Domain$Trap$strongBait = function (gear) {
	return !(!gear);
};
var $author$project$Domain$Trap$lureBoost = function (_v0) {
	var t = _v0;
	return $author$project$Domain$Trap$strongBait(t.dp) ? 1.6 : 1;
};
var $author$project$Domain$Trap$NoEffect = 1;
var $author$project$Domain$Trap$SmallOnesAvoid = 0;
var $author$project$Domain$Trap$spec = function (k) {
	if (!k) {
		return {c4: 20, c5: 0.6, aE: 30, de: 0, dr: 10, ds: 0.04, dL: 2.5, dP: 0};
	} else {
		return {c4: 60, c5: 0.5, aE: 200, de: 1, dr: 40, ds: 0.01, dL: 8, dP: 1};
	}
};
var $author$project$Domain$Trap$attraction = F3(
	function (act, place, trap) {
		var t = trap;
		return 1 + ((($author$project$Domain$Trap$spec(t.bZ).dL * act) * $author$project$Domain$Trap$lureBoost(trap)) * $author$project$Domain$Trap$siting(place));
	});
var $author$project$Domain$World$shoreBonus = function (s) {
	switch (s) {
		case 0:
			return 1.5;
		case 1:
			return 1.3;
		default:
			return 1;
	}
};
var $author$project$Domain$Pond$Deep = 2;
var $author$project$Domain$Pond$Open = 1;
var $author$project$Domain$Pond$Shallows = 0;
var $author$project$Domain$Pond$zone = function (depth) {
	return (depth < 0.5) ? 0 : ((depth < 1.0) ? 1 : 2);
};
var $author$project$Domain$World$zonePreference = function (depth) {
	var _v0 = $author$project$Domain$Pond$zone(depth);
	switch (_v0) {
		case 0:
			return 1.6;
		case 1:
			return 1.0;
		default:
			return 0.45;
	}
};
var $author$project$Domain$World$move = F6(
	function (site, act, dd, fenced, traps, patches) {
		var weightsFor = function (lured) {
			return A2(
				$author$project$Domain$WaterMap$indexedMap,
				F2(
					function (c, p) {
						var t = $author$project$Domain$Pond$waterTile(c);
						var _v8 = _Utils_Tuple2(
							A2($elm$core$List$member, c, fenced),
							A2($author$project$Domain$Pond$footing, dd, t));
						if (_v8.a) {
							return 0;
						} else {
							if (_v8.b.$ === 1) {
								var _v9 = _v8.b;
								return 0;
							} else {
								var depth = _v8.b.a;
								return (($author$project$Domain$World$zonePreference(depth) * (1 + (1.5 * p.eT))) * $author$project$Domain$World$shoreBonus(t.dV)) * function () {
									var _v10 = _Utils_Tuple2(
										lured,
										A2($author$project$Domain$WaterDict$get, c, traps));
									if (_v10.a && (!_v10.b.$)) {
										var trap = _v10.b.a;
										return A3(
											$author$project$Domain$Trap$attraction,
											act,
											{fE: depth, dV: t.dV},
											trap);
									} else {
										return 1;
									}
								}();
							}
						}
					}),
				patches);
		};
		var mobility = function (cl) {
			switch (cl.$) {
				case 0:
					return $elm$core$Maybe$Just(0.2);
				case 1:
					return $elm$core$Maybe$Just(0.2);
				default:
					switch (cl.b) {
						case 0:
							var _v5 = cl.b;
							return $elm$core$Maybe$Just(0.6);
						case 1:
							var _v6 = cl.b;
							return $elm$core$Maybe$Nothing;
						default:
							var _v7 = cl.b;
							return $elm$core$Maybe$Nothing;
					}
			}
		};
		var fieldFor = function (lured) {
			var weights = weightsFor(lured);
			var weightOf = function (c) {
				return A2($author$project$Domain$WaterMap$get, c, weights);
			};
			return {
				gs: A2(
					$author$project$Domain$WaterMap$initialize,
					site,
					function (c) {
						return $elm$core$List$sum(
							A2(
								$elm$core$List$map,
								weightOf,
								$author$project$Domain$Pond$neighbors(c)));
					}),
				fk: weightOf
			};
		};
		var luredField = fieldFor(true);
		var plainField = fieldFor(false);
		var pulledBy = function (cl) {
			if ((cl.$ === 2) && (!cl.a)) {
				var _v3 = cl.a;
				return plainField;
			} else {
				return luredField;
			}
		};
		var exposedAt = function (c) {
			return !luredField.fk(c);
		};
		var fraction = F2(
			function (base, c) {
				return exposedAt(c) ? 0.9 : (base * act);
			});
		var diffuse = F3(
			function (_v1, base, field_) {
				var weightOf = _v1.fk;
				var neighborWeight = _v1.gs;
				return A2(
					$author$project$Domain$WaterMap$initialize,
					site,
					function (c) {
						var wSum = A2($author$project$Domain$WaterMap$get, c, neighborWeight);
						var inflow = $elm$core$List$sum(
							A2(
								$elm$core$List$map,
								function (n) {
									var wn = A2($author$project$Domain$WaterMap$get, n, neighborWeight);
									return (wn > 0) ? (((A2(fraction, base, n) * A2($author$project$Domain$WaterMap$get, n, field_)) * weightOf(c)) / wn) : 0;
								},
								$author$project$Domain$Pond$neighbors(c)));
						var here = A2($author$project$Domain$WaterMap$get, c, field_);
						var out = (wSum > 0) ? (A2(fraction, base, c) * here) : 0;
						return (here - out) + inflow;
					});
			});
		var moving = A2(
			$elm$core$List$filterMap,
			function (cl) {
				return A2(
					$elm$core$Maybe$map,
					function (base) {
						return _Utils_Tuple2(
							cl,
							A3(
								diffuse,
								pulledBy(cl),
								base,
								A2(
									$author$project$Domain$WaterMap$map,
									A2(
										$elm$core$Basics$composeR,
										function ($) {
											return $.a;
										},
										$author$project$Domain$Crayfish$get(cl)),
									patches)));
					},
					mobility(cl));
			},
			$author$project$Domain$Crayfish$allClasses);
		return A2(
			$author$project$Domain$WaterMap$indexedMap,
			F2(
				function (c, p) {
					return _Utils_update(
						p,
						{
							a: A3(
								$elm$core$List$foldl,
								F2(
									function (_v0, cf) {
										var cl = _v0.a;
										var field = _v0.b;
										return A3(
											$author$project$Domain$Crayfish$set,
											cl,
											A2($author$project$Domain$WaterMap$get, c, field),
											cf);
									}),
								p.a,
								moving)
						});
				}),
			patches);
	});
var $author$project$Domain$Water$stepClarity = F2(
	function (d, _v0) {
		var c = _v0;
		var target = function () {
			var _v1 = d.gH;
			switch (_v1.$) {
				case 1:
					return 0.9;
				case 2:
					return c.bc;
				case 3:
					return 0.7;
				default:
					return A3($elm$core$Basics$clamp, 0.05, 1, (((0.35 * (1 - (0.6 * c.cS))) + (((0.6 * d.d4) * d.dd) / (d.dd + 4))) + ((0.35 * d.ed) / (d.ed + 3))) - (0.55 * d.gz));
			}
		}();
		return {
			cS: A2($elm$core$Basics$max, 0, c.cS - (1 / (3 * 365))),
			bc: c.bc + (0.04 * (target - c.bc))
		};
	});
var $author$project$Domain$World$murkiness = F2(
	function (act, w) {
		return _Utils_update(
			w,
			{
				aG: A2(
					$author$project$Domain$Water$stepClarity,
					{
						d4: act,
						ed: $author$project$Domain$World$carpCrowd(w),
						dd: $author$project$Domain$World$crayfishDensity(w),
						gz: $author$project$Domain$World$plantCover(w),
						gH: w.fh
					},
					w.aG)
			});
	});
var $author$project$Domain$Calendar$next = function (_v0) {
	var d = _v0;
	return d + 1;
};
var $elm$random$Random$Generator = $elm$core$Basics$identity;
var $elm$random$Random$andThen = F2(
	function (callback, _v0) {
		var genA = _v0;
		return function (seed) {
			var _v1 = genA(seed);
			var result = _v1.a;
			var newSeed = _v1.b;
			var _v2 = callback(result);
			var genB = _v2;
			return genB(newSeed);
		};
	});
var $author$project$Domain$Crayfish$broodSize = {hU: 400, h6: 200};
var $elm$random$Random$constant = function (value) {
	return function (seed) {
		return _Utils_Tuple2(value, seed);
	};
};
var $elm$core$Bitwise$xor = _Bitwise_xor;
var $elm$random$Random$peel = function (_v0) {
	var state = _v0.a;
	var word = (state ^ (state >>> ((state >>> 28) + 4))) * 277803737;
	return ((word >>> 22) ^ word) >>> 0;
};
var $elm$random$Random$float = F2(
	function (a, b) {
		return function (seed0) {
			var seed1 = $elm$random$Random$next(seed0);
			var range = $elm$core$Basics$abs(b - a);
			var n1 = $elm$random$Random$peel(seed1);
			var n0 = $elm$random$Random$peel(seed0);
			var lo = (134217727 & n1) * 1.0;
			var hi = (67108863 & n0) * 1.0;
			var val = ((hi * 134217728.0) + lo) / 9007199254740992.0;
			var scaled = (val * range) + a;
			return _Utils_Tuple2(
				scaled,
				$elm$random$Random$next(seed1));
		};
	});
var $elm$random$Random$listHelp = F4(
	function (revList, n, gen, seed) {
		listHelp:
		while (true) {
			if (n < 1) {
				return _Utils_Tuple2(revList, seed);
			} else {
				var _v0 = gen(seed);
				var value = _v0.a;
				var newSeed = _v0.b;
				var $temp$revList = A2($elm$core$List$cons, value, revList),
					$temp$n = n - 1,
					$temp$gen = gen,
					$temp$seed = newSeed;
				revList = $temp$revList;
				n = $temp$n;
				gen = $temp$gen;
				seed = $temp$seed;
				continue listHelp;
			}
		}
	});
var $elm$random$Random$list = F2(
	function (n, _v0) {
		var gen = _v0;
		return function (seed) {
			return A4($elm$random$Random$listHelp, _List_Nil, n, gen, seed);
		};
	});
var $elm$random$Random$map = F2(
	function (func, _v0) {
		var genA = _v0;
		return function (seed0) {
			var _v1 = genA(seed0);
			var a = _v1.a;
			var seed1 = _v1.b;
			return _Utils_Tuple2(
				func(a),
				seed1);
		};
	});
var $elm$random$Random$map2 = F3(
	function (func, _v0, _v1) {
		var genA = _v0;
		var genB = _v1;
		return function (seed0) {
			var _v2 = genA(seed0);
			var a = _v2.a;
			var seed1 = _v2.b;
			var _v3 = genB(seed1);
			var b = _v3.a;
			var seed2 = _v3.b;
			return _Utils_Tuple2(
				A2(func, a, b),
				seed2);
		};
	});
var $elm$core$Tuple$pair = F2(
	function (a, b) {
		return _Utils_Tuple2(a, b);
	});
var $elm$random$Random$getByWeight = F3(
	function (_v0, others, countdown) {
		getByWeight:
		while (true) {
			var weight = _v0.a;
			var value = _v0.b;
			if (!others.b) {
				return value;
			} else {
				var second = others.a;
				var otherOthers = others.b;
				if (_Utils_cmp(
					countdown,
					$elm$core$Basics$abs(weight)) < 1) {
					return value;
				} else {
					var $temp$_v0 = second,
						$temp$others = otherOthers,
						$temp$countdown = countdown - $elm$core$Basics$abs(weight);
					_v0 = $temp$_v0;
					others = $temp$others;
					countdown = $temp$countdown;
					continue getByWeight;
				}
			}
		}
	});
var $elm$random$Random$weighted = F2(
	function (first, others) {
		var normalize = function (_v0) {
			var weight = _v0.a;
			return $elm$core$Basics$abs(weight);
		};
		var total = normalize(first) + $elm$core$List$sum(
			A2($elm$core$List$map, normalize, others));
		return A2(
			$elm$random$Random$map,
			A2($elm$random$Random$getByWeight, first, others),
			A2($elm$random$Random$float, 0, total));
	});
var $author$project$Domain$World$releaseBroods = F4(
	function (site, dd, mothers, patches) {
		var submerged = function (c) {
			return !_Utils_eq(
				A2(
					$author$project$Domain$Pond$footing,
					dd,
					$author$project$Domain$Pond$waterTile(c)),
				$author$project$Domain$Pond$Exposed);
		};
		var nests = A2(
			$elm$core$List$filter,
			function (_v2) {
				var wgt = _v2.a;
				return wgt > 0;
			},
			A2(
				$elm$core$List$map,
				function (c) {
					return _Utils_Tuple2(
						A2($author$project$Domain$WaterMap$get, c, mothers),
						c);
				},
				$author$project$Domain$Pond$waterCells(site)));
		var oneBrood = function () {
			if (nests.b) {
				var first = nests.a;
				var rest = nests.b;
				return A2(
					$elm$random$Random$map,
					$elm$core$Maybe$Just,
					A3(
						$elm$random$Random$map2,
						$elm$core$Tuple$pair,
						A2($elm$random$Random$weighted, first, rest),
						A2($elm$random$Random$float, $author$project$Domain$Crayfish$broodSize.h6, $author$project$Domain$Crayfish$broodSize.hU)));
			} else {
				return $elm$random$Random$constant($elm$core$Maybe$Nothing);
			}
		}();
		var expected = A2($author$project$Domain$WaterMap$sum, $elm$core$Basics$identity, mothers);
		var whole = $elm$core$Basics$floor(expected);
		var count = A2(
			$elm$random$Random$map,
			function (u) {
				return (_Utils_cmp(u, expected - whole) < 0) ? (whole + 1) : whole;
			},
			A2($elm$random$Random$float, 0, 1));
		var addJuveniles = F3(
			function (n, c, ps) {
				return A3(
					$author$project$Domain$WaterMap$update,
					c,
					function (p) {
						return _Utils_update(
							p,
							{
								a: A3(
									$author$project$Domain$Crayfish$update,
									$author$project$Domain$Crayfish$Juvenile,
									$elm$core$Basics$add(n),
									p.a)
							});
					},
					ps);
			});
		var place = F2(
			function (_v0, ps) {
				var nest = _v0.a;
				var size = _v0.b;
				var around = A2(
					$elm$core$List$filter,
					submerged,
					$author$project$Domain$Pond$neighbors(nest));
				var share = $elm$core$List$isEmpty(around) ? 0 : ((size / 2) / $elm$core$List$length(around));
				return A3(
					$elm$core$List$foldl,
					addJuveniles(share),
					A3(
						addJuveniles,
						size - (share * $elm$core$List$length(around)),
						nest,
						ps),
					around);
			});
		return A2(
			$elm$random$Random$map,
			function (drawn) {
				var broods = A2($elm$core$List$filterMap, $elm$core$Basics$identity, drawn);
				return _Utils_Tuple2(
					A3($elm$core$List$foldl, place, patches, broods),
					A2($elm$core$List$map, $elm$core$Tuple$second, broods));
			},
			A2(
				$elm$random$Random$andThen,
				function (n) {
					return A2($elm$random$Random$list, n, oneBrood);
				},
				count));
	});
var $author$project$Domain$Trap$catchment = function (k) {
	var r = $author$project$Domain$Trap$spec(k).dP;
	var others = A2(
		$elm$core$List$filter,
		function (d) {
			return !_Utils_eq(
				d,
				_Utils_Tuple2(0, 0));
		},
		A2(
			$elm$core$List$concatMap,
			function (dy) {
				return A2(
					$elm$core$List$map,
					function (dx) {
						return _Utils_Tuple2(dx, dy);
					},
					A2($elm$core$List$range, -r, r));
			},
			A2($elm$core$List$range, -r, r)));
	return A2(
		$elm$core$List$cons,
		_Utils_Tuple2(0, 0),
		others);
};
var $author$project$Domain$Crayfish$Baited = 2;
var $elm$core$Basics$e = _Basics_e;
var $author$project$Domain$Trap$meshFactor = F2(
	function (_v0, cl) {
		var t = _v0;
		var _v1 = _Utils_Tuple2(t.dp, cl);
		_v1$3:
		while (true) {
			if (_v1.a === 2) {
				switch (_v1.b.$) {
					case 2:
						if (!_v1.b.a) {
							var _v2 = _v1.a;
							var _v3 = _v1.b;
							var _v4 = _v3.a;
							return 2.5;
						} else {
							break _v1$3;
						}
					case 0:
						var _v5 = _v1.a;
						var _v6 = _v1.b;
						return 1.9;
					default:
						var _v7 = _v1.a;
						var _v8 = _v1.b;
						return 1.9;
				}
			} else {
				break _v1$3;
			}
		}
		return 1;
	});
var $author$project$Domain$Trap$room = F2(
	function (inside, _v0) {
		var t = _v0;
		return A3(
			$elm$core$Basics$clamp,
			0,
			1,
			1 - (($author$project$Domain$Crayfish$adultsTotal(inside) + (0.3 * $author$project$Domain$Crayfish$immature(inside))) / $author$project$Domain$Trap$spec(t.bZ).aE));
	});
var $author$project$Domain$Trap$fish = F4(
	function (activity, place, _v0, trap) {
		var inside = _v0.hZ;
		var here = _v0.hS;
		var t = trap;
		var share = F2(
			function (part, whole) {
				return (whole > 0) ? (part / whole) : 0;
			});
		var s = $author$project$Domain$Trap$spec(t.bZ);
		var k = ((activity * $author$project$Domain$Trap$lureBoost(trap)) * A2($author$project$Domain$Trap$room, inside, trap)) * $author$project$Domain$Trap$siting(place);
		var willing = A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return v * (1 - A2(
						$elm$core$Basics$pow,
						$elm$core$Basics$e,
						(-(A3(
							$author$project$Domain$Crayfish$catchRate,
							2,
							{fp: s.c5, cC: s.ds},
							cl) * A2($author$project$Domain$Trap$meshFactor, trap, cl))) * k));
				}),
			here);
		var willingAdults = $author$project$Domain$Crayfish$adultsTotal(willing);
		var ca = A2(
			$elm$core$Basics$min,
			s.c4 * A2($author$project$Domain$Trap$room, inside, trap),
			willingAdults);
		var deterrence = function () {
			var _v1 = s.de;
			if (!_v1) {
				return A2(
					$elm$core$Basics$pow,
					$elm$core$Basics$e,
					(-(ca + $author$project$Domain$Crayfish$adultsTotal(inside))) / 3);
			} else {
				return 1;
			}
		}();
		var willingYoung = $author$project$Domain$Crayfish$immature(willing) * deterrence;
		var cj = A2(
			$elm$core$Basics$min,
			s.dr * A2($author$project$Domain$Trap$room, inside, trap),
			willingYoung);
		return A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return $author$project$Domain$Crayfish$isAdult(cl) ? (v * A2(share, ca, willingAdults)) : ((v * deterrence) * A2(share, cj, willingYoung));
				}),
			willing);
	});
var $author$project$Domain$World$runTraps = F4(
	function (act, dd, traps, patches) {
		return A3(
			$author$project$Domain$WaterDict$foldl,
			F3(
				function (wc, trap, _v0) {
					var ps = _v0.a;
					var landed = _v0.b;
					var _v1 = A2(
						$author$project$Domain$Pond$footing,
						dd,
						$author$project$Domain$Pond$waterTile(wc));
					if (_v1.$ === 1) {
						return _Utils_Tuple2(ps, landed);
					} else {
						var depth = _v1.a;
						var place = {
							fE: depth,
							dV: $author$project$Domain$Pond$waterTile(wc).dV
						};
						var fishAt = F2(
							function (cell, _v3) {
								var ps1 = _v3.a;
								var inside = _v3.b;
								if (_Utils_eq(
									A2(
										$author$project$Domain$Pond$footing,
										dd,
										$author$project$Domain$Pond$waterTile(cell)),
									$author$project$Domain$Pond$Exposed)) {
									return _Utils_Tuple2(ps1, inside);
								} else {
									var p = A2($author$project$Domain$WaterMap$get, cell, ps1);
									var entered = A4(
										$author$project$Domain$Trap$fish,
										act,
										place,
										{hS: p.a, hZ: inside},
										trap);
									return _Utils_Tuple2(
										A3(
											$author$project$Domain$WaterMap$set,
											cell,
											_Utils_update(
												p,
												{
													a: A2($author$project$Domain$Crayfish$sub, p.a, entered)
												}),
											ps1),
										A2($author$project$Domain$Crayfish$add, inside, entered));
								}
							});
						var _v2 = A3(
							$elm$core$List$foldl,
							fishAt,
							_Utils_Tuple2(ps, $author$project$Domain$Crayfish$empty),
							A2(
								$elm$core$List$filterMap,
								function (d) {
									return A2(
										$elm$core$Maybe$andThen,
										$author$project$Domain$Pond$water,
										A2(
											$author$project$Domain$Pond$offset,
											d,
											$author$project$Domain$Pond$cellOf(wc)));
								},
								$author$project$Domain$Trap$catchment(
									$author$project$Domain$Trap$kind(trap))));
						var ps_ = _v2.a;
						var got = _v2.b;
						return _Utils_Tuple2(
							ps_,
							A2(
								$elm$core$List$cons,
								_Utils_Tuple2(wc, got),
								landed));
					}
				}),
			_Utils_Tuple2(patches, _List_Nil),
			traps);
	});
var $author$project$Domain$Restoring$seeding = 0.0012;
var $author$project$Domain$Skill$RefugeTub = 17;
var $author$project$Domain$Restoring$tubDragonfly = 15;
var $author$project$Domain$Restoring$tubScorpion = 0.15;
var $author$project$Domain$World$shelter = F2(
	function (doy, w) {
		var bump = F3(
			function (_native, more, natives) {
				return A3(
					$author$project$Domain$Natives$set,
					_native,
					A2($author$project$Domain$Natives$get, _native, natives) + more,
					natives);
			});
		return ((!A2($author$project$Domain$World$knows, 17, w)) || ((doy < 130) || (doy > 230))) ? w.ic : A3(
			bump,
			4,
			$author$project$Domain$Restoring$tubScorpion,
			A3(bump, 5, $author$project$Domain$Restoring$tubDragonfly, w.ic));
	});
var $author$project$Domain$World$sprout = F2(
	function (t, p) {
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		return (ceiling >= 0.6) ? _Utils_update(
			p,
			{
				eT: A2($elm$core$Basics$min, ceiling, p.eT + (0.12 * ceiling))
			}) : p;
	});
var $author$project$Domain$Natives$Flier = 1;
var $author$project$Domain$Natives$inWindow = F2(
	function (_v0, doy) {
		var from = _v0.a;
		var to = _v0.b;
		return (_Utils_cmp(doy, from) > -1) && (_Utils_cmp(doy, to) < 1);
	});
var $author$project$Domain$Natives$Crawler = 2;
var $author$project$Domain$Natives$Swimmer = 0;
var $author$project$Domain$Natives$Fish = 0;
var $author$project$Domain$Natives$Insect = 1;
var $author$project$Domain$Natives$Mollusc = 2;
var $author$project$Domain$Natives$group = function (n) {
	switch (n) {
		case 0:
			return 0;
		case 1:
			return 0;
		case 2:
			return 0;
		case 3:
			return 1;
		case 4:
			return 1;
		case 5:
			return 1;
		default:
			return 2;
	}
};
var $author$project$Domain$Natives$mobility = function (n) {
	var _v0 = $author$project$Domain$Natives$group(n);
	switch (_v0) {
		case 0:
			return 0;
		case 1:
			return 1;
		default:
			return 2;
	}
};
var $author$project$Domain$Natives$BroodOnly = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Natives$Eaten = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Natives$params = function (n) {
	switch (n) {
		case 0:
			return {
				aB: _Utils_Tuple2(120, 250),
				aC: 0.002,
				aD: $author$project$Domain$Natives$Eaten(0.004),
				aE: 1500,
				aK: 0.035,
				aj: 0,
				av: 0.9,
				aR: 12
			};
		case 1:
			return {
				aB: _Utils_Tuple2(100, 170),
				aC: 0.0005,
				aD: $author$project$Domain$Natives$BroodOnly(0.35),
				aE: 300,
				aK: 0.05,
				aj: 0,
				av: 0.5,
				aR: 20
			};
		case 2:
			return {
				aB: _Utils_Tuple2(130, 220),
				aC: 0.002,
				aD: $author$project$Domain$Natives$Eaten(0.0025),
				aE: 600,
				aK: 0.02,
				aj: 0,
				av: 0.3,
				aR: 15
			};
		case 3:
			return {
				aB: _Utils_Tuple2(130, 230),
				aC: 0.003,
				aD: $author$project$Domain$Natives$Eaten(0.006),
				aE: 60,
				aK: 0.025,
				aj: 0.034,
				av: 0.9,
				aR: 3
			};
		case 4:
			return {
				aB: _Utils_Tuple2(130, 230),
				aC: 0.002,
				aD: $author$project$Domain$Natives$Eaten(0.004),
				aE: 150,
				aK: 0.02,
				aj: 0.006,
				av: 0.95,
				aR: 5
			};
		case 5:
			return {
				aB: _Utils_Tuple2(120, 270),
				aC: 0.003,
				aD: $author$project$Domain$Natives$Eaten(0.006),
				aE: 3000,
				aK: 0.05,
				aj: 1.0,
				av: 0.5,
				aR: 40
			};
		default:
			return {
				aB: _Utils_Tuple2(140, 240),
				aC: 0.006,
				aD: $author$project$Domain$Natives$Eaten(0.0035),
				aE: 2000,
				aK: 0.02,
				aj: 0,
				av: 0.3,
				aR: 30
			};
	}
};
var $elm$random$Random$step = F2(
	function (_v0, seed) {
		var generator = _v0;
		return generator(seed);
	});
var $author$project$Domain$Natives$stepOne = F4(
	function (p, n, count, seed) {
		var pr = $author$project$Domain$Natives$params(n);
		var habitat = (1 - pr.av) + (pr.av * A2($elm$core$Basics$min, 1, p.gz / 0.35));
		var exposure = (count * count) / (count + (pr.aR * p.cQ));
		var crayfishPressure = p.dd * p.d4;
		var capacity = A2($elm$core$Basics$max, 1, (pr.aE * p.cQ) * habitat);
		var breeding = p.g8 && A2($author$project$Domain$Natives$inWindow, pr.aB, p.eh);
		var baseline = 0.0007 * count;
		var _v0 = function () {
			if (($author$project$Domain$Natives$mobility(n) === 1) && breeding) {
				if (pr.aj >= 1) {
					return _Utils_Tuple3((pr.aj * p.cQ) * habitat, false, seed);
				} else {
					var welcoming = (habitat > 0.6) && (p.dd < 1.5);
					var _v1 = A2(
						$elm$random$Random$step,
						A2($elm$random$Random$float, 0, 1),
						seed);
					var roll = _v1.a;
					var s = _v1.b;
					return (welcoming && ((_Utils_cmp(
						count,
						A2($author$project$Domain$Natives$target, p.cQ, n)) < 0) && (_Utils_cmp(roll, pr.aj) < 0))) ? _Utils_Tuple3(2, count < 1, s) : _Utils_Tuple3(0, false, s);
				}
			} else {
				return _Utils_Tuple3(0, false, seed);
			}
		}();
		var immigrants = _v0.a;
		var arrived = _v0.b;
		var seed_ = _v0.c;
		var _v2 = function () {
			var _v3 = pr.aD;
			if (!_v3.$) {
				var c = _v3.a;
				return _Utils_Tuple2(c, 1);
			} else {
				var k = _v3.a;
				return _Utils_Tuple2(
					0,
					A2($elm$core$Basics$pow, $elm$core$Basics$e, (-k) * crayfishPressure));
			}
		}();
		var adultRate = _v2.a;
		var broodSurvival = _v2.b;
		var predation = (((adultRate * p.dd) + (pr.aC * p.ed)) * p.d4) * exposure;
		var growth = breeding ? (((pr.aK * broodSurvival) * count) * (1 - (count / capacity))) : 0;
		var next = (((count + growth) - predation) - baseline) + immigrants;
		return _Utils_Tuple3(
			((next < 1) && (immigrants <= 0)) ? 0 : A2($elm$core$Basics$max, 0, next),
			arrived,
			seed_);
	});
var $author$project$Domain$Natives$step = F3(
	function (p, natives, seed0) {
		return A3(
			$elm$core$List$foldl,
			F2(
				function (n, _v0) {
					var ns = _v0.a;
					var arrived = _v0.b;
					var seed = _v0.c;
					var _v1 = A4(
						$author$project$Domain$Natives$stepOne,
						p,
						n,
						A2($author$project$Domain$Natives$get, n, ns),
						seed);
					var v = _v1.a;
					var didArrive = _v1.b;
					var seed_ = _v1.c;
					return _Utils_Tuple3(
						A3($author$project$Domain$Natives$set, n, v, ns),
						didArrive ? A2($elm$core$List$cons, n, arrived) : arrived,
						seed_);
				}),
			_Utils_Tuple3(natives, _List_Nil, seed0),
			$author$project$Domain$Natives$all);
	});
var $author$project$Domain$Calendar$waterTemperature = function (date) {
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	return 16 - (11 * $elm$core$Basics$cos(((2 * $elm$core$Basics$pi) * (doy - 25)) / 365));
};
var $author$project$Domain$World$stepEcology = function (world) {
	var seeds = function () {
		var _v12 = world.ae;
		if (!_v12.b) {
			return 0;
		} else {
			var cells = _v12;
			return ($author$project$Domain$Restoring$seeding * $elm$core$List$sum(
				A2(
					$elm$core$List$map,
					function (c) {
						return A2($author$project$Domain$WaterMap$get, c, world.n).eT;
					},
					cells))) / $elm$core$List$length(cells);
		}
	}();
	var pondAdults = $author$project$Domain$World$crayfishTotals(world).hf;
	var freeAdults = function (p) {
		return $author$project$Domain$Crayfish$active(p.a) + $author$project$Domain$Crayfish$burrowed(p.a);
	};
	var date = $author$project$Domain$Calendar$next(world.hq);
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	var mated = _Utils_eq(doy, $author$project$Domain$Crayfish$matingSeasonEnd) ? $author$project$Domain$Crayfish$matedShare(pondAdults) : world.dB;
	var temperature = $author$project$Domain$Calendar$waterTemperature(date);
	var act = $author$project$Domain$Crayfish$activity(temperature);
	var _v0 = $author$project$Domain$Water$advance(world.fh);
	var water = _v0.a;
	var waterEvent = _v0.b;
	var dd = A2($author$project$Domain$Water$drawdown, world.k, water);
	var spawnShore = function (t) {
		return (t.dV !== 2) && (!_Utils_eq(
			A2($author$project$Domain$Pond$footing, dd, t),
			$author$project$Domain$Pond$Exposed));
	};
	var draining = $author$project$Domain$Water$isLowered(water);
	var habitatOf = F2(
		function (t, p) {
			return {
				d4: act,
				ed: $author$project$Domain$World$carpCrowd(world) / 2,
				eh: doy,
				bI: draining,
				bS: A2($author$project$Domain$Pond$footing, dd, t),
				eT: p.eT,
				dV: t.dV,
				cf: temperature
			};
		});
	var burrowed = A2(
		$author$project$Domain$World$mapWater,
		F2(
			function (t, p) {
				return _Utils_update(
					p,
					{
						a: A2(
							$author$project$Domain$Crayfish$burrow,
							A2(habitatOf, t, p),
							p.a)
					});
			}),
		A3($author$project$Domain$World$keepOut, world.k, world.ae, world.n));
	var sunk = _Utils_eq(water, $author$project$Domain$Water$Full) ? world.iR : $author$project$Domain$WaterDict$empty;
	var moved = A6($author$project$Domain$World$move, world.k, act, dd, world.ae, sunk, burrowed);
	var _v1 = A4($author$project$Domain$World$runTraps, act, dd, sunk, moved);
	var trapped = _v1.a;
	var landed = _v1.b;
	var w0 = _Utils_update(
		world,
		{
			da: A3(
				$elm$core$List$foldl,
				A2(
					$elm$core$Basics$composeR,
					$elm$core$Tuple$second,
					$author$project$Domain$Catches$record(4)),
				world.da,
				landed),
			hq: date,
			eq: A2(
				$elm$core$List$sortBy,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $author$project$Domain$Pond$bearing),
				A2(
					$elm$core$List$map,
					$elm$core$Tuple$mapSecond($author$project$Domain$Crayfish$total),
					landed)),
			n: trapped,
			fh: water
		});
	var _v2 = function () {
		if (!waterEvent.$) {
			if (!waterEvent.a) {
				var _v4 = waterEvent.a;
				return $author$project$Domain$World$kaiboriHarvest(w0);
			} else {
				var _v5 = waterEvent.a;
				return _Utils_Tuple2(
					_Utils_update(
						w0,
						{
							aG: $author$project$Domain$Water$consolidate(w0.aG),
							n: A2($author$project$Domain$World$mapWater, $author$project$Domain$World$sprout, w0.n)
						}),
					_List_fromArray(
						[$author$project$Domain$Story$SeedBankSprouts]));
			}
		} else {
			return _Utils_Tuple2(w0, _List_Nil);
		}
	}();
	var afterEvent = _v2.a;
	var eventStories = _v2.b;
	var _v6 = A3(
		$author$project$Domain$WaterMap$foldl,
		F3(
			function (c, p, _v7) {
				var sh = _v7.a;
				var all = _v7.b;
				return _Utils_Tuple2(
					spawnShore(
						$author$project$Domain$Pond$waterTile(c)) ? (sh + freeAdults(p)) : sh,
					all + freeAdults(p));
			}),
		_Utils_Tuple2(0, 0),
		afterEvent.n);
	var shoreFree = _v6.a;
	var pondFree = _v6.b;
	var gathering = (shoreFree > 0) ? (pondFree / shoreFree) : 0;
	var grownAndReleased = A2(
		$author$project$Domain$WaterMap$indexedMap,
		F2(
			function (c, p) {
				var t = $author$project$Domain$Pond$waterTile(c);
				var h = A2(habitatOf, t, p);
				var survived = A2($author$project$Domain$Crayfish$demography, h, p.a);
				var stranded = (draining && _Utils_eq(h.bS, $author$project$Domain$Pond$Exposed)) ? A2(
					$elm$core$Basics$max,
					0,
					$author$project$Domain$Crayfish$total(p.a) - $author$project$Domain$Crayfish$total(survived)) : 0;
				var _v11 = A3(
					$author$project$Domain$Crayfish$brood,
					h,
					{hN: gathering, h8: mated},
					survived);
				var crayfish = _v11.a;
				var released = _v11.b;
				return _Utils_Tuple2(
					{
						a: crayfish,
						eT: A9(
							$author$project$Domain$World$growPlant,
							temperature,
							act,
							seeds,
							A2($author$project$Domain$World$insideFence, c, world),
							$author$project$Domain$World$carpCrowd(afterEvent),
							world.aG,
							t,
							h.bS,
							p)
					},
					_Utils_Tuple2(released, stranded));
			}),
		afterEvent.n);
	var _v8 = A2(
		$elm$random$Random$step,
		A4(
			$author$project$Domain$World$releaseBroods,
			world.k,
			dd,
			A2(
				$author$project$Domain$WaterMap$map,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$second, $elm$core$Tuple$first),
				grownAndReleased),
			A2($author$project$Domain$WaterMap$map, $elm$core$Tuple$first, grownAndReleased)),
		afterEvent.gN);
	var _v9 = _v8.a;
	var spawned = _v9.a;
	var broods = _v9.b;
	var spawnSeed = _v8.b;
	var broodStories = ((pondAdults < 20) && (!$elm$core$List$isEmpty(broods))) ? _List_fromArray(
		[$author$project$Domain$Story$BroodReleased]) : _List_Nil;
	var strandedToday = A2(
		$author$project$Domain$WaterMap$sum,
		A2($elm$core$Basics$composeR, $elm$core$Tuple$second, $elm$core$Tuple$second),
		grownAndReleased);
	var w3 = A2(
		$author$project$Domain$World$murkiness,
		act,
		_Utils_update(
			afterEvent,
			{bY: afterEvent.bY + strandedToday, dB: mated, n: spawned, gN: spawnSeed}));
	var _v10 = A3(
		$author$project$Domain$Natives$step,
		{
			d4: act,
			ed: $author$project$Domain$World$carpCrowd(w3),
			dd: $author$project$Domain$World$crayfishDensity(w3),
			eh: doy,
			gz: $author$project$Domain$World$plantCover(w3),
			cQ: $author$project$Domain$World$room(w3),
			g8: !draining
		},
		w3.ic,
		w3.gN);
	var grown = _v10.a;
	var arrived = _v10.b;
	var seed = _v10.c;
	var totals = $author$project$Domain$World$crayfishTotals(w3);
	var patches = (totals.ci < 0.5) ? A2(
		$author$project$Domain$WaterMap$map,
		function (p) {
			return _Utils_update(
				p,
				{a: $author$project$Domain$Crayfish$empty});
		},
		w3.n) : w3.n;
	return _Utils_Tuple2(
		_Utils_update(
			w3,
			{
				ic: A2(
					$author$project$Domain$World$shelter,
					doy,
					_Utils_update(
						w3,
						{ic: grown})),
				n: patches,
				gN: seed
			}),
		_Utils_ap(
			eventStories,
			_Utils_ap(
				broodStories,
				A2($elm$core$List$map, $author$project$Domain$Story$NativeReturned, arrived))));
};
var $author$project$Domain$World$init = F3(
	function (site, carried, seedValue) {
		var natives = $author$project$Domain$Natives$initial(
			$author$project$Domain$Pond$roominess(site));
		var blank = {
			eb: carried.eU,
			ed: 0,
			da: $author$project$Domain$Catches$empty,
			aG: $author$project$Domain$Water$initialClarity,
			ao: $author$project$Domain$Management$initialCrew,
			hq: $author$project$Domain$Calendar$start,
			a1: $author$project$Domain$Disturbance$none,
			ae: _List_Nil,
			a3: _List_Nil,
			hY: 1,
			cD: _List_Nil,
			bY: 0,
			cE: _List_Nil,
			eq: _List_Nil,
			a4: _List_Nil,
			dB: $author$project$Domain$Crayfish$matedShare(1000),
			ic: natives,
			n: A2(
				$author$project$Domain$WaterMap$initialize,
				site,
				function (c) {
					return {
						a: $author$project$Domain$Crayfish$fromList(
							_List_fromArray(
								[
									_Utils_Tuple2($author$project$Domain$Crayfish$Juvenile, 4),
									_Utils_Tuple2(
									A2($author$project$Domain$Crayfish$Adult, 1, 0),
									6)
								])),
						eT: 0.05 * $author$project$Domain$Pond$plantCeiling(
							$author$project$Domain$Pond$waterTile(c))
					};
				}),
			bp: $elm$core$Maybe$Nothing,
			aQ: {da: 0, hs: 0, ap: 0},
			b6: _List_Nil,
			al: {hf: 1, da: $author$project$Domain$Catches$empty, a0: 0, dA: $author$project$Domain$World$emptyMark, ic: natives, gz: 0},
			gN: $elm$random$Random$initialSeed(seedValue),
			k: site,
			dX: 0,
			ai: _List_Nil,
			iR: $author$project$Domain$WaterDict$empty,
			fh: $author$project$Domain$Water$Full
		};
		var spunUp = A3(
			$elm$core$List$foldl,
			F2(
				function (_v0, w) {
					return $author$project$Domain$World$stepEcology(w).a;
				}),
			blank,
			A2($elm$core$List$range, 1, 365 * 3));
		var adults = $author$project$Domain$World$crayfishTotals(spunUp).hf;
		return $author$project$Domain$World$recordSnapshot(
			function (w) {
				return _Utils_update(
					w,
					{
						al: $author$project$Domain$World$seasonStartOf(w)
					});
			}(
				function (w) {
					return A3($elm$core$List$foldr, $author$project$Domain$World$learn, w, carried.e4);
				}(
					_Utils_update(
						spunUp,
						{
							ed: 0,
							hq: $author$project$Domain$Calendar$start,
							hY: adults,
							ic: natives,
							dX: $author$project$Domain$World$plantCover(spunUp),
							ai: _List_fromArray(
								[
									$author$project$Domain$Story$Welcome(site)
								])
						}))));
	});
var $author$project$Domain$Calendar$Autumn = 2;
var $author$project$Main$GotLooks = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $author$project$Main$SeasonLooks = F4(
	function (spring, summer, autumn, winter) {
		return {fs: autumn, gU: spring, gY: summer, ha: winter};
	});
var $author$project$Domain$Calendar$Spring = 0;
var $author$project$Domain$Calendar$Summer = 1;
var $author$project$Domain$Calendar$Winter = 3;
var $elm$core$Task$onError = _Scheduler_onError;
var $elm$core$Task$attempt = F2(
	function (resultToMessage, task) {
		return $elm$core$Task$command(
			A2(
				$elm$core$Task$onError,
				A2(
					$elm$core$Basics$composeL,
					A2($elm$core$Basics$composeL, $elm$core$Task$succeed, resultToMessage),
					$elm$core$Result$Err),
				A2(
					$elm$core$Task$andThen,
					A2(
						$elm$core$Basics$composeL,
						A2($elm$core$Basics$composeL, $elm$core$Task$succeed, resultToMessage),
						$elm$core$Result$Ok),
					task)));
	});
var $author$project$View$Scene$Ground$colors = function (season) {
	switch (season) {
		case 0:
			return {bO: '#ffe45c', bP: '#ffffff', bQ: 700, bU: '#8cc25a', bl: '#5f9f45', bm: '#b4dc72', a7: '#8fb7bd', b4: '#d8bd86', b7: '#a9d66a', b8: '#7fae4f', ca: '#d3b582'};
		case 1:
			return {bO: '#ffffff', bP: '#c3b4ff', bQ: 260, bU: '#6fae48', bl: '#46873a', bm: '#93cb58', a7: '#4f8f3f', b4: '#cfb27a', b7: '#8fd057', b8: '#5f9a43', ca: '#c9aa76'};
		case 2:
			return {bO: '#e2622e', bP: '#f0b13c', bQ: 900, bU: '#b3a852', bl: '#8b8a3e', bm: '#d6c468', a7: '#c99b36', b4: '#cda871', b7: '#f4d060', b8: '#a39a4a', ca: '#c7a572'};
		default:
			return {bO: '#f6f8f8', bP: '#ffffff', bQ: 900, bU: '#dcdccb', bl: '#b5ae8a', bm: '#fbfcfa', a7: '#8f7a58', b4: '#ddd6c4', b7: '#c9b27c', b8: '#cbc8b4', ca: '#bda883'};
	}
};
var $elm$core$String$concat = function (strings) {
	return A2($elm$core$String$join, '', strings);
};
var $elm$core$String$fromFloat = _String_fromNumber;
var $author$project$View$Scene$Ground$image = F2(
	function (site, season) {
		var spot = F2(
			function (salt, k) {
				return _Utils_Tuple2(
					$author$project$View$Scene$Ground$extent.iZ + (($author$project$View$Scene$Ground$extent.hx - $author$project$View$Scene$Ground$extent.iZ) * $author$project$View$Scene$Palette$hash(salt + (k * 2))),
					$author$project$View$Scene$Ground$extent.iE + (($author$project$View$Scene$Ground$extent.ig - $author$project$View$Scene$Ground$extent.iE) * $author$project$View$Scene$Palette$hash((salt + (k * 2)) + 1)));
			});
		var ofWater = function (fn) {
			return A2(
				$elm$core$List$map,
				A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, fn),
				$author$project$Domain$Pond$waterCells(site));
		};
		var n = function (v) {
			return $elm$core$String$fromFloat(
				$elm$core$Basics$round(v * 100) / 100);
		};
		var rect = F3(
			function (color, _v5, _v6) {
				var x0 = _v5.a;
				var y0 = _v5.b;
				var x1 = _v6.a;
				var y1 = _v6.b;
				return '<rect x=\'' + (n(x0 - $author$project$View$Scene$Ground$extent.iZ) + ('\' y=\'' + (n($author$project$View$Scene$Ground$extent.ig - y1) + ('\' width=\'' + (n(x1 - x0) + ('\' height=\'' + (n(y1 - y0) + ('\' fill=\'' + (color + '\'/>')))))))));
			});
		var c = $author$project$View$Scene$Ground$colors(season);
		var tufts = A2(
			$elm$core$List$map,
			function (k) {
				var _v4 = A2(spot, 5000, k);
				var x = _v4.a;
				var y = _v4.b;
				return '<path d=\'M' + (n(x - $author$project$View$Scene$Ground$extent.iZ) + (' ' + (n($author$project$View$Scene$Ground$extent.ig - y) + ('l-.07 -.17m.07 .17l.01 -.22m-.01 .22l.08 -.16\' stroke=\'' + (((!A2($elm$core$Basics$modBy, 3, k)) ? c.bl : c.bm) + '\'/>')))));
			},
			A2($elm$core$List$range, 1, 4200));
		var blob = F4(
			function (color, opacity, _v3, r) {
				var x = _v3.a;
				var y = _v3.b;
				return '<ellipse cx=\'' + (n(x - $author$project$View$Scene$Ground$extent.iZ) + ('\' cy=\'' + (n($author$project$View$Scene$Ground$extent.ig - y) + ('\' rx=\'' + (n(r) + ('\' ry=\'' + (n(r * 0.8) + ('\' fill=\'' + (color + ('\' opacity=\'' + (n(opacity) + '\'/>')))))))))));
			});
		var flowers = A2(
			$elm$core$List$map,
			function (k) {
				return A4(
					blob,
					(!A2($elm$core$Basics$modBy, 3, k)) ? c.bP : c.bO,
					0.95,
					A2(spot, 20000, k),
					0.065);
			},
			A2($elm$core$List$range, 1, c.bQ));
		var paddies = A2(
			$elm$core$List$cons,
			A3(
				rect,
				c.b8,
				_Utils_Tuple2(-34, -19),
				_Utils_Tuple2(34, -8.1)),
			A2(
				$elm$core$List$concatMap,
				function (k) {
					var x0 = (-23.5) + (k * 6.8);
					return A2(
						$elm$core$List$cons,
						A3(
							rect,
							c.a7,
							_Utils_Tuple2(x0, -13.4),
							_Utils_Tuple2(x0 + 6.4, -8.7)),
						A2(
							$elm$core$List$cons,
							A3(
								rect,
								c.a7,
								_Utils_Tuple2(x0, -19),
								_Utils_Tuple2(x0 + 6.4, -13.9)),
							A2(
								$elm$core$List$map,
								function (i) {
									return A4(
										blob,
										c.b7,
										0.9,
										_Utils_Tuple2(
											(x0 + 0.35) + (0.42 * A2($elm$core$Basics$modBy, 15, i)),
											$author$project$View$Scene$Ground$riceRow((i / 15) | 0)),
										0.13);
								},
								A2($elm$core$List$range, 0, 329))));
				},
				A2($elm$core$List$range, -2, 8)));
		var patches = A2(
			$elm$core$List$map,
			function (k) {
				return A4(
					blob,
					(!A2($elm$core$Basics$modBy, 2, k)) ? c.bm : c.bl,
					0.35,
					A2(spot, 100, k),
					0.6 + (1.6 * $author$project$View$Scene$Palette$hash(k * 17)));
			},
			A2($elm$core$List$range, 1, 560));
		var pebbles = A2(
			$elm$core$List$concatMap,
			function (t) {
				var _v2 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v2.a;
				var y = _v2.b;
				return A2(
					$elm$core$List$map,
					function (k) {
						return A4(
							blob,
							(!A2($elm$core$Basics$modBy, 2, k)) ? '#b9ab8c' : '#7d6c52',
							0.8,
							_Utils_Tuple2(
								(x - 0.8) + (1.6 * $author$project$View$Scene$Palette$hash((t.gN * 31) + k)),
								(y - 0.8) + (1.6 * $author$project$View$Scene$Palette$hash((t.gN * 37) + k))),
							0.03 + (0.06 * $author$project$View$Scene$Palette$hash((t.gN * 41) + k)));
					},
					A2($elm$core$List$range, 1, 9));
			},
			A2(
				$elm$core$List$filter,
				function (t) {
					return t.dV !== 2;
				},
				A2(
					$elm$core$List$map,
					$author$project$Domain$Pond$waterTile,
					$author$project$Domain$Pond$waterCells(site))));
		var shore = F3(
			function (color, opacity, r) {
				return ofWater(
					function (t) {
						return A4(
							blob,
							color,
							opacity,
							$author$project$View$Scene$Ground$centerOf(t),
							r);
					});
			});
		var terraces = A2(
			$elm$core$List$concatMap,
			function (_v1) {
				var from = _v1.a;
				var to = _v1.b;
				return A2(
					$elm$core$List$cons,
					A3(
						rect,
						'#8f8877',
						_Utils_Tuple2(-34, from - 1.0),
						_Utils_Tuple2(34, from - 0.25)),
					_Utils_ap(
						A2(
							$elm$core$List$map,
							function (k) {
								return A4(
									blob,
									(!A2($elm$core$Basics$modBy, 3, k)) ? '#b3ab98' : ((A2($elm$core$Basics$modBy, 3, k) === 1) ? '#a0988a' : '#6f6959'),
									0.9,
									_Utils_Tuple2(
										((-33.8) + (0.26 * k)) + (0.1 * $author$project$View$Scene$Palette$hash(k * 7)),
										(from - 0.9) + (0.5 * $author$project$View$Scene$Palette$hash(
											(k * 11) + $elm$core$Basics$round(from)))),
									0.12 + (0.06 * $author$project$View$Scene$Palette$hash(k * 13)));
							},
							A2($elm$core$List$range, 0, 259)),
						A2(
							$elm$core$List$map,
							function (k) {
								var x0 = ((-2.9) + (6 * k)) + (0.9 * ($author$project$View$Scene$Palette$hash(
									(k * 31) + $elm$core$Basics$round(to)) - 0.5));
								return A3(
									rect,
									c.a7,
									_Utils_Tuple2(
										A2($elm$core$Basics$max, -13, x0),
										from),
									_Utils_Tuple2(
										A2($elm$core$Basics$min, 13, x0 + 5.7),
										to));
							},
							A2($elm$core$List$range, -2, 2))));
			},
			$author$project$View$Scene$Ground$bands(site));
		var _v0 = _Utils_Tuple2(2048, 1024);
		var imageWidth = _v0.a;
		var imageHeight = _v0.b;
		var sy = imageHeight / ($author$project$View$Scene$Ground$extent.ig - $author$project$View$Scene$Ground$extent.iE);
		var sx = imageWidth / ($author$project$View$Scene$Ground$extent.hx - $author$project$View$Scene$Ground$extent.iZ);
		return $elm$core$String$concat(
			_Utils_ap(
				_List_fromArray(
					[
						'<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'' + (n(imageWidth) + ('\' height=\'' + (n(imageHeight) + '\'>'))),
						'<filter id=\'soft\' x=\'-20%\' y=\'-20%\' width=\'140%\' height=\'140%\'><feGaussianBlur stdDeviation=\'.45\'/></filter>',
						'<filter id=\'grain\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.035 .05\' numOctaves=\'4\' seed=\'3\'/><feColorMatrix values=\'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33\'/></filter>',
						'<rect width=\'100%\' height=\'100%\' fill=\'' + (c.bU + '\'/>'),
						'<g transform=\'scale(' + ($elm$core$String$fromFloat(sx) + (' ' + ($elm$core$String$fromFloat(sy) + ')\'>'))),
						'<g filter=\'url(#soft)\'>'
					]),
				_Utils_ap(
					patches,
					_Utils_ap(
						_List_fromArray(
							['</g><g fill=\'none\' stroke-width=\'.045\' stroke-linecap=\'round\' opacity=\'.75\'>']),
						_Utils_ap(
							tufts,
							_Utils_ap(
								_List_fromArray(
									['</g>']),
								_Utils_ap(
									flowers,
									_Utils_ap(
										_List_fromArray(
											[
												'<g filter=\'url(#soft)\'>',
												A3(
												rect,
												c.b4,
												_Utils_Tuple2(-34, -6.85),
												_Utils_Tuple2(34, -6.25)),
												'</g>'
											]),
										_Utils_ap(
											paddies,
											_Utils_ap(
												terraces,
												_Utils_ap(
													_List_fromArray(
														['<g filter=\'url(#soft)\'>']),
													_Utils_ap(
														A3(shore, c.ca, 0.55, 1.15),
														_Utils_ap(
															A3(shore, '#6f5638', 1, 0.7),
															_Utils_ap(
																ofWater(
																	function (t) {
																		return A4(
																			blob,
																			'#3f3022',
																			0.75 * A3($elm$core$Basics$clamp, 0, 1, t.by / 1.1),
																			$author$project$View$Scene$Ground$centerOf(t),
																			0.9);
																	}),
																_Utils_ap(
																	_List_fromArray(
																		['</g>']),
																	_Utils_ap(
																		pebbles,
																		_List_fromArray(
																			['</g><rect width=\'100%\' height=\'100%\' filter=\'url(#grain)\' opacity=\'.38\'/></svg>'])))))))))))))))));
	});
var $author$project$View$Scene$Palette$Look = F2(
	function (props, ground) {
		return {hO: ground, iw: props};
	});
var $elm_explorations$webgl$WebGL$Texture$Wrap = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Texture$clampToEdge = 33071;
var $elm_explorations$webgl$WebGL$Texture$Resize = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Texture$linear = 9729;
var $elm_explorations$webgl$WebGL$Texture$linearMipmapLinear = 9987;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Texture = function (a) {
	return {$: 1, a: a};
};
var $elm_explorations$webgl$WebGL$Texture$LoadError = {$: 0};
var $elm_explorations$webgl$WebGL$Texture$SizeError = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $elm_explorations$webgl$WebGL$Texture$loadWith = F2(
	function (_v0, url) {
		var magnify = _v0.h7;
		var minify = _v0.gn;
		var horizontalWrap = _v0.hV;
		var verticalWrap = _v0.iX;
		var flipY = _v0.hJ;
		var expand = F4(
			function (_v1, _v2, _v3, _v4) {
				var mag = _v1;
				var min = _v2;
				var hor = _v3;
				var vert = _v4;
				return A6(_Texture_load, mag, min, hor, vert, flipY, url);
			});
		return A4(expand, magnify, minify, horizontalWrap, verticalWrap);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Material$loadWith = F2(
	function (options, url) {
		return A2(
			$elm$core$Task$map,
			function (data) {
				return $ianmackenzie$elm_3d_scene$Scene3d$Types$Texture(
					{x: data, dF: options, g6: url});
			},
			A2($elm_explorations$webgl$WebGL$Texture$loadWith, options, url));
	});
var $author$project$View$Scene$Palette$shades = F2(
	function (season, paint) {
		var bySeason = F4(
			function (spring, summer, autumn, winter) {
				switch (season) {
					case 0:
						return spring;
					case 1:
						return summer;
					case 2:
						return autumn;
					default:
						return winter;
				}
			});
		switch (paint) {
			case 0:
				return A4(
					bySeason,
					_Utils_Tuple2('#4f8f3a', '#a9d45c'),
					_Utils_Tuple2('#2c6e33', '#79b848'),
					_Utils_Tuple2('#a3521f', '#f0a63a'),
					_Utils_Tuple2('#6a5f4c', '#b9ab90'));
			case 1:
				return A4(
					bySeason,
					_Utils_Tuple2('#5f9a3e', '#c2dd6a'),
					_Utils_Tuple2('#3a7a35', '#93c653'),
					_Utils_Tuple2('#96301f', '#e8683a'),
					_Utils_Tuple2('#74664f', '#cbbda3'));
			case 2:
				return A4(
					bySeason,
					_Utils_Tuple2('#24573a', '#5d9a55'),
					_Utils_Tuple2('#1f4f36', '#4f8f50'),
					_Utils_Tuple2('#24533a', '#5b8c4f'),
					_Utils_Tuple2('#2b5244', '#a9c2b4'));
			case 3:
				return A4(
					bySeason,
					_Utils_Tuple2('#dc8fa8', '#fde3ea'),
					_Utils_Tuple2('#35763a', '#86c052'),
					_Utils_Tuple2('#b4552a', '#f3b04a'),
					_Utils_Tuple2('#6f6153', '#c4b6a4'));
			case 4:
				return _Utils_Tuple2('#4a3324', '#8a6545');
			case 5:
				return A4(
					bySeason,
					_Utils_Tuple2('#4c8a35', '#a8d65f'),
					_Utils_Tuple2('#3b7f35', '#8cc850'),
					_Utils_Tuple2('#8c7a35', '#d9c062'),
					_Utils_Tuple2('#8a7d55', '#cfc198'));
			case 6:
				return A4(
					bySeason,
					_Utils_Tuple2('#5e8f3f', '#b5d46a'),
					_Utils_Tuple2('#3f7f3a', '#93c255'),
					_Utils_Tuple2('#8f7a3a', '#e0c36c'),
					_Utils_Tuple2('#8f7f58', '#d8c79a'));
			case 7:
				return _Utils_Tuple2('#5b3a1f', '#8f6135');
			case 8:
				return _Utils_Tuple2('#6f6f68', '#c4c2b4');
			case 9:
				return _Utils_Tuple2('#7a5534', '#c49a66');
			case 10:
				return _Utils_Tuple2('#4b3423', '#7d5a3c');
			case 11:
				return A4(
					bySeason,
					_Utils_Tuple2('#8a6b38', '#d9ba74'),
					_Utils_Tuple2('#8a6b38', '#d9ba74'),
					_Utils_Tuple2('#8a6b38', '#d9ba74'),
					_Utils_Tuple2('#8f7a55', '#f1ead9'));
			case 12:
				return _Utils_Tuple2('#cdbf9f', '#f3ead2');
			case 13:
				return _Utils_Tuple2('#d99b72', '#ffd9b3');
			case 14:
				return _Utils_Tuple2('#c79a45', '#f9dd8c');
			case 15:
				return _Utils_Tuple2('#2f6aa8', '#6fb0ea');
			case 16:
				return _Utils_Tuple2('#cf9320', '#ffd25a');
			case 17:
				return _Utils_Tuple2('#2f8a5a', '#79cf96');
			case 18:
				return _Utils_Tuple2('#c4567a', '#ff9fb8');
			case 19:
				return _Utils_Tuple2('#2f3d38', '#5f7568');
			case 20:
				return _Utils_Tuple2('#17130f', '#3a322b');
			case 21:
				return _Utils_Tuple2('#cfd6da', '#ffffff');
			case 22:
				return _Utils_Tuple2('#8f1414', '#ff4a30');
			case 23:
				return _Utils_Tuple2('#5d0c0f', '#b81f1c');
			case 24:
				return _Utils_Tuple2('#b5573c', '#ff9a78');
			case 25:
				return _Utils_Tuple2('#4f5f45', '#a9b78c');
			case 26:
				return _Utils_Tuple2('#8fa9b5', '#f2fbff');
			case 27:
				return _Utils_Tuple2('#b0531c', '#ffab4e');
			case 28:
				return _Utils_Tuple2('#5f452c', '#b08c5e');
			case 29:
				return _Utils_Tuple2('#2f7f8f', '#7fe0d8');
			case 30:
				return _Utils_Tuple2('#23281a', '#6d7a3f');
			case 31:
				return _Utils_Tuple2('#4b3a28', '#a8875a');
			case 32:
				return _Utils_Tuple2('#a87414', '#ffd560');
			case 33:
				return _Utils_Tuple2('#8b989f', '#f4f8fa');
			case 34:
				return _Utils_Tuple2('#22303a', '#5d707c');
			case 35:
				return _Utils_Tuple2('#d9451f', '#ff8d5c');
			case 36:
				return _Utils_Tuple2('#1f5f35', '#77c255');
			case 37:
				return A4(
					bySeason,
					_Utils_Tuple2('#3f8f45', '#8ed066'),
					_Utils_Tuple2('#2f8443', '#7cc95c'),
					_Utils_Tuple2('#7a7a35', '#c9b053'),
					_Utils_Tuple2('#6f6a45', '#a99b68'));
			case 38:
				return _Utils_Tuple2('#f2a7c3', '#fffafc');
			case 39:
				return A4(
					bySeason,
					_Utils_Tuple2('#e6b800', '#fff06a'),
					_Utils_Tuple2('#6d86e0', '#c5d3ff'),
					_Utils_Tuple2('#b3121f', '#ff4a3d'),
					_Utils_Tuple2('#8a7d55', '#cfc198'));
			default:
				return _Utils_Tuple2('#2a1a10', '#7a5638');
		}
	});
var $author$project$View$Scene$Palette$propImage = function (season) {
	var strip = F2(
		function (i, paint) {
			var id = 'p' + $elm$core$String$fromInt(i);
			var _v0 = A2($author$project$View$Scene$Palette$shades, season, paint);
			var low = _v0.a;
			var high = _v0.b;
			return '<linearGradient id=\'' + (id + ('\' x1=\'0\' y1=\'1\' x2=\'0\' y2=\'0\'><stop offset=\'0\' stop-color=\'' + (low + ('\'/><stop offset=\'1\' stop-color=\'' + (high + ('\'/></linearGradient><rect x=\'' + ($elm$core$String$fromInt(i * 8) + ('\' y=\'0\' width=\'8\' height=\'64\' fill=\'url(#' + (id + ')\'/>')))))))));
		});
	return '<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'512\' height=\'64\'>' + ($elm$core$String$concat(
		A2($elm$core$List$indexedMap, strip, $author$project$View$Scene$Palette$paints)) + '</svg>');
};
var $elm$core$String$replace = F3(
	function (before, after, string) {
		return A2(
			$elm$core$String$join,
			after,
			A2($elm$core$String$split, before, string));
	});
var $author$project$View$Scene$Palette$load = F2(
	function (groundImage, season) {
		var uri = function (svg) {
			return 'data:image/svg+xml,' + A3(
				$elm$core$String$replace,
				'#',
				'%23',
				A3($elm$core$String$replace, '%', '%25', svg));
		};
		var options = {hJ: true, hV: $elm_explorations$webgl$WebGL$Texture$clampToEdge, h7: $elm_explorations$webgl$WebGL$Texture$linear, gn: $elm_explorations$webgl$WebGL$Texture$linearMipmapLinear, iX: $elm_explorations$webgl$WebGL$Texture$clampToEdge};
		return A3(
			$elm$core$Task$map2,
			$author$project$View$Scene$Palette$Look,
			A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Material$loadWith,
				_Utils_update(
					options,
					{gn: $elm_explorations$webgl$WebGL$Texture$linear}),
				uri(
					$author$project$View$Scene$Palette$propImage(season))),
			A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Material$loadWith,
				options,
				uri(groundImage)));
	});
var $elm$core$Task$map4 = F5(
	function (func, taskA, taskB, taskC, taskD) {
		return A2(
			$elm$core$Task$andThen,
			function (a) {
				return A2(
					$elm$core$Task$andThen,
					function (b) {
						return A2(
							$elm$core$Task$andThen,
							function (c) {
								return A2(
									$elm$core$Task$andThen,
									function (d) {
										return $elm$core$Task$succeed(
											A4(func, a, b, c, d));
									},
									taskD);
							},
							taskC);
					},
					taskB);
			},
			taskA);
	});
var $author$project$Main$loadLooks = function (site) {
	var look = function (season) {
		return A2(
			$author$project$View$Scene$Palette$load,
			A2($author$project$View$Scene$Ground$image, site, season),
			season);
	};
	return A2(
		$elm$core$Task$attempt,
		$author$project$Main$GotLooks(site),
		A5(
			$elm$core$Task$map4,
			$author$project$Main$SeasonLooks,
			look(0),
			look(1),
			look(2),
			look(3)));
};
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Main$titled = F3(
	function (place, kit, flags) {
		var _v0 = A2($author$project$Main$arrange, place.k, flags);
		var layout = _v0.a;
		var stage = _v0.b;
		return _Utils_Tuple2(
			{
				bg: 0,
				o: $elm$core$Maybe$Nothing,
				S: _List_Nil,
				bN: flags,
				aL: $elm$core$Maybe$Nothing,
				dt: layout,
				b_: _List_Nil,
				aN: flags.d3 ? $author$project$Main$Preparing : $author$project$Main$Unavailable,
				aP: $author$project$Main$NoPanel,
				ah: place,
				cO: $elm$core$Maybe$Nothing,
				aw: _List_Nil,
				cR: 0,
				aS: 0,
				cd: stage,
				Y: $elm$core$Maybe$Nothing,
				h: A3($author$project$Domain$World$init, place.k, kit, flags.gN)
			},
			flags.d3 ? $author$project$Main$loadLooks(place.k) : $elm$core$Platform$Cmd$none);
	});
var $author$project$Main$init = function (flags) {
	return A3(
		$author$project$Main$titled,
		$author$project$View$PondScene$prepare($author$project$Domain$Pond$firstSite),
		$author$project$Domain$Skill$starter($author$project$Domain$Pond$firstSite),
		flags);
};
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $author$project$Main$DropOutside = {$: 7};
var $author$project$Main$Frame = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$Playing = 1;
var $author$project$Main$Resized = F2(
	function (a, b) {
		return {$: 19, a: a, b: b};
	});
var $elm$core$Platform$Sub$batch = _Platform_batch;
var $author$project$Domain$Calendar$season = function (date) {
	var _v0 = $author$project$Domain$Calendar$month(date);
	switch (_v0) {
		case 3:
			return 0;
		case 4:
			return 0;
		case 5:
			return 0;
		case 6:
			return 1;
		case 7:
			return 1;
		case 8:
			return 1;
		case 9:
			return 2;
		case 10:
			return 2;
		case 11:
			return 2;
		default:
			return 3;
	}
};
var $author$project$Main$currentLook = function (model) {
	var _v0 = model.aN;
	if (_v0.$ === 1) {
		var looks = _v0.a;
		return $elm$core$Maybe$Just(
			function () {
				var _v1 = $author$project$Domain$Calendar$season(model.h.hq);
				switch (_v1) {
					case 0:
						return looks.gU;
					case 1:
						return looks.gY;
					case 2:
						return looks.fs;
					default:
						return looks.ha;
				}
			}());
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$lively = function (model) {
	return (model.aS === 1) && ((!_Utils_eq(
		$author$project$Main$currentLook(model),
		$elm$core$Maybe$Nothing)) && (!model.bN.ec));
};
var $elm$core$Platform$Sub$none = $elm$core$Platform$Sub$batch(_List_Nil);
var $elm$browser$Browser$AnimationManager$Delta = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$AnimationManager$State = F3(
	function (subs, request, oldTime) {
		return {eJ: oldTime, gJ: request, gX: subs};
	});
var $elm$browser$Browser$AnimationManager$init = $elm$core$Task$succeed(
	A3($elm$browser$Browser$AnimationManager$State, _List_Nil, $elm$core$Maybe$Nothing, 0));
var $elm$core$Process$kill = _Scheduler_kill;
var $elm$browser$Browser$AnimationManager$now = _Browser_now(0);
var $elm$browser$Browser$AnimationManager$rAF = _Browser_rAF(0);
var $elm$core$Platform$sendToSelf = _Platform_sendToSelf;
var $elm$core$Process$spawn = _Scheduler_spawn;
var $elm$browser$Browser$AnimationManager$onEffects = F3(
	function (router, subs, _v0) {
		var request = _v0.gJ;
		var oldTime = _v0.eJ;
		var _v1 = _Utils_Tuple2(request, subs);
		if (_v1.a.$ === 1) {
			if (!_v1.b.b) {
				var _v2 = _v1.a;
				return $elm$browser$Browser$AnimationManager$init;
			} else {
				var _v4 = _v1.a;
				return A2(
					$elm$core$Task$andThen,
					function (pid) {
						return A2(
							$elm$core$Task$andThen,
							function (time) {
								return $elm$core$Task$succeed(
									A3(
										$elm$browser$Browser$AnimationManager$State,
										subs,
										$elm$core$Maybe$Just(pid),
										time));
							},
							$elm$browser$Browser$AnimationManager$now);
					},
					$elm$core$Process$spawn(
						A2(
							$elm$core$Task$andThen,
							$elm$core$Platform$sendToSelf(router),
							$elm$browser$Browser$AnimationManager$rAF)));
			}
		} else {
			if (!_v1.b.b) {
				var pid = _v1.a.a;
				return A2(
					$elm$core$Task$andThen,
					function (_v3) {
						return $elm$browser$Browser$AnimationManager$init;
					},
					$elm$core$Process$kill(pid));
			} else {
				return $elm$core$Task$succeed(
					A3($elm$browser$Browser$AnimationManager$State, subs, request, oldTime));
			}
		}
	});
var $elm$time$Time$Posix = $elm$core$Basics$identity;
var $elm$time$Time$millisToPosix = $elm$core$Basics$identity;
var $elm$browser$Browser$AnimationManager$onSelfMsg = F3(
	function (router, newTime, _v0) {
		var subs = _v0.gX;
		var oldTime = _v0.eJ;
		var send = function (sub) {
			if (!sub.$) {
				var tagger = sub.a;
				return A2(
					$elm$core$Platform$sendToApp,
					router,
					tagger(
						$elm$time$Time$millisToPosix(newTime)));
			} else {
				var tagger = sub.a;
				return A2(
					$elm$core$Platform$sendToApp,
					router,
					tagger(newTime - oldTime));
			}
		};
		return A2(
			$elm$core$Task$andThen,
			function (pid) {
				return A2(
					$elm$core$Task$andThen,
					function (_v1) {
						return $elm$core$Task$succeed(
							A3(
								$elm$browser$Browser$AnimationManager$State,
								subs,
								$elm$core$Maybe$Just(pid),
								newTime));
					},
					$elm$core$Task$sequence(
						A2($elm$core$List$map, send, subs)));
			},
			$elm$core$Process$spawn(
				A2(
					$elm$core$Task$andThen,
					$elm$core$Platform$sendToSelf(router),
					$elm$browser$Browser$AnimationManager$rAF)));
	});
var $elm$browser$Browser$AnimationManager$Time = function (a) {
	return {$: 0, a: a};
};
var $elm$browser$Browser$AnimationManager$subMap = F2(
	function (func, sub) {
		if (!sub.$) {
			var tagger = sub.a;
			return $elm$browser$Browser$AnimationManager$Time(
				A2($elm$core$Basics$composeL, func, tagger));
		} else {
			var tagger = sub.a;
			return $elm$browser$Browser$AnimationManager$Delta(
				A2($elm$core$Basics$composeL, func, tagger));
		}
	});
_Platform_effectManagers['Browser.AnimationManager'] = _Platform_createManager($elm$browser$Browser$AnimationManager$init, $elm$browser$Browser$AnimationManager$onEffects, $elm$browser$Browser$AnimationManager$onSelfMsg, 0, $elm$browser$Browser$AnimationManager$subMap);
var $elm$browser$Browser$AnimationManager$subscription = _Platform_leaf('Browser.AnimationManager');
var $elm$browser$Browser$AnimationManager$onAnimationFrameDelta = function (tagger) {
	return $elm$browser$Browser$AnimationManager$subscription(
		$elm$browser$Browser$AnimationManager$Delta(tagger));
};
var $elm$browser$Browser$Events$onAnimationFrameDelta = $elm$browser$Browser$AnimationManager$onAnimationFrameDelta;
var $elm$browser$Browser$Events$Document = 0;
var $elm$browser$Browser$Events$MySub = F3(
	function (a, b, c) {
		return {$: 0, a: a, b: b, c: c};
	});
var $elm$browser$Browser$Events$State = F2(
	function (subs, pids) {
		return {gy: pids, gX: subs};
	});
var $elm$browser$Browser$Events$init = $elm$core$Task$succeed(
	A2($elm$browser$Browser$Events$State, _List_Nil, $elm$core$Dict$empty));
var $elm$browser$Browser$Events$nodeToKey = function (node) {
	if (!node) {
		return 'd_';
	} else {
		return 'w_';
	}
};
var $elm$browser$Browser$Events$addKey = function (sub) {
	var node = sub.a;
	var name = sub.b;
	return _Utils_Tuple2(
		_Utils_ap(
			$elm$browser$Browser$Events$nodeToKey(node),
			name),
		sub);
};
var $elm$core$Dict$fromList = function (assocs) {
	return A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, dict) {
				var key = _v0.a;
				var value = _v0.b;
				return A3($elm$core$Dict$insert, key, value, dict);
			}),
		$elm$core$Dict$empty,
		assocs);
};
var $elm$core$Dict$merge = F6(
	function (leftStep, bothStep, rightStep, leftDict, rightDict, initialResult) {
		var stepState = F3(
			function (rKey, rValue, _v0) {
				stepState:
				while (true) {
					var list = _v0.a;
					var result = _v0.b;
					if (!list.b) {
						return _Utils_Tuple2(
							list,
							A3(rightStep, rKey, rValue, result));
					} else {
						var _v2 = list.a;
						var lKey = _v2.a;
						var lValue = _v2.b;
						var rest = list.b;
						if (_Utils_cmp(lKey, rKey) < 0) {
							var $temp$rKey = rKey,
								$temp$rValue = rValue,
								$temp$_v0 = _Utils_Tuple2(
								rest,
								A3(leftStep, lKey, lValue, result));
							rKey = $temp$rKey;
							rValue = $temp$rValue;
							_v0 = $temp$_v0;
							continue stepState;
						} else {
							if (_Utils_cmp(lKey, rKey) > 0) {
								return _Utils_Tuple2(
									list,
									A3(rightStep, rKey, rValue, result));
							} else {
								return _Utils_Tuple2(
									rest,
									A4(bothStep, lKey, lValue, rValue, result));
							}
						}
					}
				}
			});
		var _v3 = A3(
			$elm$core$Dict$foldl,
			stepState,
			_Utils_Tuple2(
				$elm$core$Dict$toList(leftDict),
				initialResult),
			rightDict);
		var leftovers = _v3.a;
		var intermediateResult = _v3.b;
		return A3(
			$elm$core$List$foldl,
			F2(
				function (_v4, result) {
					var k = _v4.a;
					var v = _v4.b;
					return A3(leftStep, k, v, result);
				}),
			intermediateResult,
			leftovers);
	});
var $elm$browser$Browser$Events$Event = F2(
	function (key, event) {
		return {fJ: event, fU: key};
	});
var $elm$browser$Browser$Events$spawn = F3(
	function (router, key, _v0) {
		var node = _v0.a;
		var name = _v0.b;
		var actualNode = function () {
			if (!node) {
				return _Browser_doc;
			} else {
				return _Browser_window;
			}
		}();
		return A2(
			$elm$core$Task$map,
			function (value) {
				return _Utils_Tuple2(key, value);
			},
			A3(
				_Browser_on,
				actualNode,
				name,
				function (event) {
					return A2(
						$elm$core$Platform$sendToSelf,
						router,
						A2($elm$browser$Browser$Events$Event, key, event));
				}));
	});
var $elm$core$Dict$union = F2(
	function (t1, t2) {
		return A3($elm$core$Dict$foldl, $elm$core$Dict$insert, t2, t1);
	});
var $elm$browser$Browser$Events$onEffects = F3(
	function (router, subs, state) {
		var stepRight = F3(
			function (key, sub, _v6) {
				var deads = _v6.a;
				var lives = _v6.b;
				var news = _v6.c;
				return _Utils_Tuple3(
					deads,
					lives,
					A2(
						$elm$core$List$cons,
						A3($elm$browser$Browser$Events$spawn, router, key, sub),
						news));
			});
		var stepLeft = F3(
			function (_v4, pid, _v5) {
				var deads = _v5.a;
				var lives = _v5.b;
				var news = _v5.c;
				return _Utils_Tuple3(
					A2($elm$core$List$cons, pid, deads),
					lives,
					news);
			});
		var stepBoth = F4(
			function (key, pid, _v2, _v3) {
				var deads = _v3.a;
				var lives = _v3.b;
				var news = _v3.c;
				return _Utils_Tuple3(
					deads,
					A3($elm$core$Dict$insert, key, pid, lives),
					news);
			});
		var newSubs = A2($elm$core$List$map, $elm$browser$Browser$Events$addKey, subs);
		var _v0 = A6(
			$elm$core$Dict$merge,
			stepLeft,
			stepBoth,
			stepRight,
			state.gy,
			$elm$core$Dict$fromList(newSubs),
			_Utils_Tuple3(_List_Nil, $elm$core$Dict$empty, _List_Nil));
		var deadPids = _v0.a;
		var livePids = _v0.b;
		var makeNewPids = _v0.c;
		return A2(
			$elm$core$Task$andThen,
			function (pids) {
				return $elm$core$Task$succeed(
					A2(
						$elm$browser$Browser$Events$State,
						newSubs,
						A2(
							$elm$core$Dict$union,
							livePids,
							$elm$core$Dict$fromList(pids))));
			},
			A2(
				$elm$core$Task$andThen,
				function (_v1) {
					return $elm$core$Task$sequence(makeNewPids);
				},
				$elm$core$Task$sequence(
					A2($elm$core$List$map, $elm$core$Process$kill, deadPids))));
	});
var $elm$browser$Browser$Events$onSelfMsg = F3(
	function (router, _v0, state) {
		var key = _v0.fU;
		var event = _v0.fJ;
		var toMessage = function (_v2) {
			var subKey = _v2.a;
			var _v3 = _v2.b;
			var node = _v3.a;
			var name = _v3.b;
			var decoder = _v3.c;
			return _Utils_eq(subKey, key) ? A2(_Browser_decodeEvent, decoder, event) : $elm$core$Maybe$Nothing;
		};
		var messages = A2($elm$core$List$filterMap, toMessage, state.gX);
		return A2(
			$elm$core$Task$andThen,
			function (_v1) {
				return $elm$core$Task$succeed(state);
			},
			$elm$core$Task$sequence(
				A2(
					$elm$core$List$map,
					$elm$core$Platform$sendToApp(router),
					messages)));
	});
var $elm$browser$Browser$Events$subMap = F2(
	function (func, _v0) {
		var node = _v0.a;
		var name = _v0.b;
		var decoder = _v0.c;
		return A3(
			$elm$browser$Browser$Events$MySub,
			node,
			name,
			A2($elm$json$Json$Decode$map, func, decoder));
	});
_Platform_effectManagers['Browser.Events'] = _Platform_createManager($elm$browser$Browser$Events$init, $elm$browser$Browser$Events$onEffects, $elm$browser$Browser$Events$onSelfMsg, 0, $elm$browser$Browser$Events$subMap);
var $elm$browser$Browser$Events$subscription = _Platform_leaf('Browser.Events');
var $elm$browser$Browser$Events$on = F3(
	function (node, name, decoder) {
		return $elm$browser$Browser$Events$subscription(
			A3($elm$browser$Browser$Events$MySub, node, name, decoder));
	});
var $elm$browser$Browser$Events$onKeyDown = A2($elm$browser$Browser$Events$on, 0, 'keydown');
var $elm$browser$Browser$Events$onMouseUp = A2($elm$browser$Browser$Events$on, 0, 'mouseup');
var $elm$browser$Browser$Events$Window = 1;
var $elm$browser$Browser$Events$onResize = function (func) {
	return A3(
		$elm$browser$Browser$Events$on,
		1,
		'resize',
		A2(
			$elm$json$Json$Decode$field,
			'target',
			A3(
				$elm$json$Json$Decode$map2,
				func,
				A2($elm$json$Json$Decode$field, 'innerWidth', $elm$json$Json$Decode$int),
				A2($elm$json$Json$Decode$field, 'innerHeight', $elm$json$Json$Decode$int))));
};
var $author$project$Main$PressPause = {$: 17};
var $elm$json$Json$Decode$fail = _Json_fail;
var $elm$json$Json$Decode$string = _Json_decodeString;
var $author$project$Main$pauseKey = A2(
	$elm$json$Json$Decode$andThen,
	function (_v0) {
		var key = _v0.a;
		var held = _v0.b;
		return ((!held) && A2(
			$elm$core$List$member,
			key,
			_List_fromArray(
				['Escape', 'p', 'P']))) ? $elm$json$Json$Decode$succeed($author$project$Main$PressPause) : $elm$json$Json$Decode$fail('ほかのキー');
	},
	A3(
		$elm$json$Json$Decode$map2,
		$elm$core$Tuple$pair,
		A2($elm$json$Json$Decode$field, 'key', $elm$json$Json$Decode$string),
		A2($elm$json$Json$Decode$field, 'repeat', $elm$json$Json$Decode$bool)));
var $author$project$Main$running = function (model) {
	return (model.aS === 1) && ((!_Utils_eq(
		$author$project$Main$currentLook(model),
		$elm$core$Maybe$Nothing)) && (_Utils_eq(model.aP, $author$project$Main$NoPanel) && (_Utils_eq(model.o, $elm$core$Maybe$Nothing) && ($elm$core$List$isEmpty(model.S) && _Utils_eq(model.h.bp, $elm$core$Maybe$Nothing)))));
};
var $author$project$Main$subscriptions = function (model) {
	return $elm$core$Platform$Sub$batch(
		_List_fromArray(
			[
				($author$project$Main$running(model) || ($author$project$Main$lively(model) || ((!$elm$core$List$isEmpty(model.aw)) || (!_Utils_eq(model.Y, $elm$core$Maybe$Nothing))))) ? $elm$browser$Browser$Events$onAnimationFrameDelta($author$project$Main$Frame) : $elm$core$Platform$Sub$none,
				$elm$browser$Browser$Events$onResize($author$project$Main$Resized),
				(model.aS === 1) ? $elm$browser$Browser$Events$onKeyDown($author$project$Main$pauseKey) : $elm$core$Platform$Sub$none,
				function () {
				var _v0 = model.o;
				if (_v0.$ === 1) {
					return $elm$core$Platform$Sub$none;
				} else {
					return $elm$browser$Browser$Events$onMouseUp(
						$elm$json$Json$Decode$succeed($author$project$Main$DropOutside));
				}
			}()
			]));
};
var $author$project$View$PondScene$CarryFence = function (a) {
	return {$: 1, a: a};
};
var $author$project$View$PondScene$CarryTrap = function (a) {
	return {$: 0, a: a};
};
var $author$project$Main$ClickCell = function (a) {
	return {$: 3, a: a};
};
var $author$project$Main$DropOnCell = function (a) {
	return {$: 6, a: a};
};
var $author$project$Main$GotPondRect = function (a) {
	return {$: 10, a: a};
};
var $author$project$Domain$Command$Learn = function (a) {
	return {$: 1, a: a};
};
var $author$project$Main$Menu = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Command$MoveFence = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $author$project$Domain$Command$MoveTrap = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $author$project$Domain$Story$MovedOn = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$NotShallow = {$: 11};
var $author$project$Domain$Management$NotSubmerged = {$: 7};
var $author$project$Main$PressCell = function (a) {
	return {$: 5, a: a};
};
var $author$project$Main$Ready = function (a) {
	return {$: 1, a: a};
};
var $author$project$Main$ReportTab = function (a) {
	return {$: 0, a: a};
};
var $author$project$Main$daysPerSecond = 1;
var $author$project$Main$LogEntry = F3(
	function (day, date, story) {
		return {hq: date, a0: day, ax: story};
	});
var $author$project$Domain$Calendar$gameYear = function (_v0) {
	var d = _v0;
	return ((d / 365) | 0) + 1;
};
var $author$project$Domain$Calendar$format = function (date) {
	return $elm$core$String$fromInt(
		$author$project$Domain$Calendar$gameYear(date)) + ('年目 ' + $author$project$Domain$Calendar$formatDay(date));
};
var $author$project$Domain$Story$stopsTime = function (story) {
	switch (story.$) {
		case 0:
			return true;
		case 1:
			return true;
		case 26:
			return true;
		case 22:
			return true;
		case 24:
			return true;
		case 25:
			return true;
		default:
			return false;
	}
};
var $author$project$Main$receive = F2(
	function (stories, model) {
		var date = $author$project$Domain$Calendar$format(model.h.hq);
		return _Utils_update(
			model,
			{
				S: _Utils_ap(
					model.S,
					A2($elm$core$List$filter, $author$project$Domain$Story$stopsTime, stories)),
				b_: A2(
					$elm$core$List$take,
					40,
					_Utils_ap(
						A2(
							$elm$core$List$map,
							A2(
								$author$project$Main$LogEntry,
								$author$project$Domain$Calendar$daysElapsed(model.h.hq),
								date),
							$elm$core$List$reverse(stories)),
						model.b_))
			});
	});
var $elm$core$Dict$filter = F2(
	function (isGood, dict) {
		return A3(
			$elm$core$Dict$foldl,
			F3(
				function (k, v, d) {
					return A2(isGood, k, v) ? A3($elm$core$Dict$insert, k, v, d) : d;
				}),
			$elm$core$Dict$empty,
			dict);
	});
var $author$project$Domain$WaterDict$filter = F2(
	function (f, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$filter,
			F2(
				function (_v1, _v2) {
					var v = _v2.b;
					return f(v);
				}),
			d);
	});
var $author$project$Domain$Disturbance$calmDown = function (_v0) {
	var d = _v0;
	return A2(
		$author$project$Domain$WaterDict$filter,
		function (v) {
			return v > 0.05;
		},
		A2(
			$author$project$Domain$WaterDict$map,
			function (v) {
				return v * 0.25;
			},
			d));
};
var $author$project$Domain$Catches$ByClub = 2;
var $author$project$Domain$Management$Hands = 0;
var $author$project$Domain$Skill$RemovalClub = 13;
var $author$project$Domain$Management$OutOfReach = {$: 8};
var $author$project$Domain$Skill$ReadingCover = 3;
var $author$project$Domain$Crayfish$Grasping = 1;
var $author$project$Domain$Management$bias = function (tool) {
	switch (tool) {
		case 0:
			return 1;
		case 1:
			return 0;
		default:
			return 0;
	}
};
var $author$project$Domain$Disturbance$catchability = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Basics$pow,
			0.5,
			A2(
				$elm$core$Maybe$withDefault,
				0,
				A2($author$project$Domain$WaterDict$get, c, d)));
	});
var $author$project$Domain$Crayfish$digRate = function (cl) {
	switch (cl.$) {
		case 0:
			return 0;
		case 1:
			return 0;
		default:
			switch (cl.b) {
				case 0:
					var _v1 = cl.b;
					return 0.1;
				case 1:
					var _v2 = cl.b;
					return 0.8;
				default:
					var _v3 = cl.b;
					return 0.8;
			}
	}
};
var $elm$core$Dict$update = F3(
	function (targetKey, alter, dictionary) {
		var _v0 = alter(
			A2($elm$core$Dict$get, targetKey, dictionary));
		if (!_v0.$) {
			var value = _v0.a;
			return A3($elm$core$Dict$insert, targetKey, value, dictionary);
		} else {
			return A2($elm$core$Dict$remove, targetKey, dictionary);
		}
	});
var $author$project$Domain$WaterDict$update = F3(
	function (c, f, _v0) {
		var d = _v0;
		return A3(
			$elm$core$Dict$update,
			$author$project$Domain$Pond$ordinal(c),
			A2(
				$elm$core$Basics$composeR,
				$elm$core$Maybe$map($elm$core$Tuple$second),
				A2(
					$elm$core$Basics$composeR,
					f,
					$elm$core$Maybe$map(
						$elm$core$Tuple$pair(c)))),
			d);
	});
var $author$project$Domain$Disturbance$disturb = F2(
	function (cells, _v0) {
		var d = _v0;
		return A3(
			$elm$core$List$foldl,
			F2(
				function (c, acc) {
					return A3(
						$author$project$Domain$WaterDict$update,
						c,
						function (v) {
							return $elm$core$Maybe$Just(
								A2($elm$core$Maybe$withDefault, 0, v) + 1);
						},
						acc);
				}),
			d,
			cells);
	});
var $author$project$Domain$Management$footprint = function (tool) {
	switch (tool) {
		case 0:
			return _List_fromArray(
				[
					_Utils_Tuple2(0, 0)
				]);
		case 1:
			return _List_fromArray(
				[
					_Utils_Tuple2(0, 0)
				]);
		default:
			return _List_fromArray(
				[
					_Utils_Tuple2(0, 0)
				]);
	}
};
var $author$project$Domain$World$footprint = F2(
	function (tool, center) {
		return A2(
			$elm$core$List$filterMap,
			function (d) {
				return A2(
					$elm$core$Maybe$andThen,
					$author$project$Domain$Pond$water,
					A2(
						$author$project$Domain$Pond$offset,
						d,
						$author$project$Domain$Pond$cellOf(center)));
			},
			$author$project$Domain$Management$footprint(tool));
	});
var $author$project$Domain$Skill$QuickHands = 0;
var $author$project$Domain$Management$Spade = 2;
var $author$project$Domain$Skill$SureHands = 1;
var $author$project$Domain$World$handiness = F2(
	function (tool, w) {
		return (tool === 2) ? 1 : (A2($author$project$Domain$World$knows, 1, w) ? 3 : (A2($author$project$Domain$World$knows, 0, w) ? 1.5 : 1));
	});
var $author$project$Domain$World$pick = F3(
	function (cap, catchability, found) {
		var x = $author$project$Domain$Crayfish$total(found);
		return (x <= 0) ? $author$project$Domain$Crayfish$empty : A2($author$project$Domain$Crayfish$scale, (cap / (cap + x)) * catchability, found);
	});
var $author$project$Domain$Management$pickCap = function (tool) {
	switch (tool) {
		case 0:
			return 1;
		case 1:
			return 4;
		default:
			return 3;
	}
};
var $author$project$Domain$Management$reach = F2(
	function (tool, foot) {
		var both = function (x) {
			return $elm$core$Maybe$Just(
				{fp: x, cC: x});
		};
		var _v0 = _Utils_Tuple2(tool, foot);
		if (_v0.b.$ === 1) {
			switch (_v0.a) {
				case 0:
					var _v1 = _v0.a;
					var _v2 = _v0.b;
					return $elm$core$Maybe$Just(
						{fp: 0.6, cC: 0.4});
				case 1:
					var _v4 = _v0.a;
					var _v5 = _v0.b;
					return both(0.7);
				default:
					var _v7 = _v0.a;
					var _v8 = _v0.b;
					return both(0.8);
			}
		} else {
			switch (_v0.a) {
				case 0:
					var _v3 = _v0.a;
					var d = _v0.b.a;
					return (d < 0.4) ? $elm$core$Maybe$Just(
						{fp: 0.35, cC: 0.2}) : $elm$core$Maybe$Nothing;
				case 1:
					var _v6 = _v0.a;
					var d = _v0.b.a;
					return (d < 0.5) ? both(0.5) : ((d < 1.0) ? both(0.25) : both(0.06));
				default:
					var _v9 = _v0.a;
					var d = _v0.b.a;
					return (d < 0.3) ? both(0.6) : ((d < 0.6) ? both(0.4) : $elm$core$Maybe$Nothing);
			}
		}
	});
var $author$project$Domain$World$waterTemperature = function (w) {
	return $author$project$Domain$Calendar$waterTemperature(w.hq);
};
var $author$project$Domain$World$catchAround = F4(
	function (means, tool, center, w) {
		var insight = A2($author$project$Domain$World$knows, 3, w) ? 1.5 : 1;
		var dd = $author$project$Domain$World$drawdownNow(w);
		var reachable = A2(
			$elm$core$List$filterMap,
			function (c) {
				return A2(
					$elm$core$Maybe$map,
					$elm$core$Tuple$pair(c),
					A2(
						$author$project$Domain$Management$reach,
						tool,
						A2(
							$author$project$Domain$Pond$footing,
							dd,
							$author$project$Domain$Pond$waterTile(c))));
			},
			A2($author$project$Domain$World$footprint, tool, center));
		var act = $author$project$Domain$Crayfish$activity(
			$author$project$Domain$World$waterTemperature(w));
		var takeFrom = F2(
			function (_v2, _v3) {
				var wc = _v2.a;
				var eff = _v2.b;
				var ps = _v3.a;
				var total = _v3.b;
				var p = A2($author$project$Domain$WaterMap$get, wc, ps);
				var k = ((1 - (0.5 * p.eT)) * (0.5 + (0.5 * act))) * insight;
				var c = p.a;
				var found = function () {
					if (tool === 2) {
						return A2(
							$author$project$Domain$Crayfish$map,
							F2(
								function (cl, v) {
									return (v * $author$project$Domain$Crayfish$digRate(cl)) * eff.fp;
								}),
							c);
					} else {
						return A2(
							$author$project$Domain$Crayfish$map,
							F2(
								function (cl, v) {
									return (v * A3(
										$author$project$Domain$Crayfish$catchRate,
										$author$project$Domain$Management$bias(tool),
										eff,
										cl)) * k;
								}),
							c);
					}
				}();
				var caught = A3(
					$author$project$Domain$World$pick,
					$author$project$Domain$Management$pickCap(tool) * A2($author$project$Domain$World$handiness, tool, w),
					A2($author$project$Domain$Disturbance$catchability, wc, w.a1),
					found);
				return _Utils_Tuple2(
					A3(
						$author$project$Domain$WaterMap$set,
						wc,
						_Utils_update(
							p,
							{
								a: A2($author$project$Domain$Crayfish$sub, c, caught)
							}),
						ps),
					A2($author$project$Domain$Crayfish$add, total, caught));
			});
		if ($elm$core$List$isEmpty(reachable)) {
			return $elm$core$Result$Err($author$project$Domain$Management$OutOfReach);
		} else {
			var _v0 = A3(
				$elm$core$List$foldl,
				takeFrom,
				_Utils_Tuple2(w.n, $author$project$Domain$Crayfish$empty),
				reachable);
			var patches = _v0.a;
			var got = _v0.b;
			return $elm$core$Result$Ok(
				_Utils_update(
					w,
					{
						da: A3($author$project$Domain$Catches$record, means, got, w.da),
						a1: A2(
							$author$project$Domain$Disturbance$disturb,
							A2($elm$core$List$map, $elm$core$Tuple$first, reachable),
							w.a1),
						n: patches
					}));
		}
	});
var $elm$core$Result$withDefault = F2(
	function (def, result) {
		if (!result.$) {
			var a = result.a;
			return a;
		} else {
			return def;
		}
	});
var $author$project$Domain$World$clubSearch = function (w) {
	if (A2($author$project$Domain$World$knows, 13, w) && _Utils_eq(w.fh, $author$project$Domain$Water$Full)) {
		var spots = A2(
			$elm$core$List$filter,
			function (c) {
				return $author$project$Domain$Pond$waterTile(c).by < 0.4;
			},
			$author$project$Domain$Pond$waterCells(w.k));
		var size = A2(
			$elm$core$Basics$max,
			1,
			$elm$core$List$length(spots));
		var at = function (k) {
			return $elm$core$List$head(
				A2(
					$elm$core$List$drop,
					A2(
						$elm$core$Basics$modBy,
						size,
						($author$project$Domain$Calendar$daysElapsed(w.hq) * 11) + (k * 17)),
					spots));
		};
		return A3(
			$elm$core$List$foldl,
			F2(
				function (c, acc) {
					return A2(
						$elm$core$Result$withDefault,
						acc,
						A4($author$project$Domain$World$catchAround, 2, 0, c, acc));
				}),
			w,
			A2(
				$elm$core$List$filterMap,
				at,
				A2($elm$core$List$range, 1, (w.ao.fg / 2) | 0)));
	} else {
		return w;
	}
};
var $elm$core$Tuple$mapFirst = F2(
	function (func, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		return _Utils_Tuple2(
			func(x),
			y);
	});
var $author$project$Domain$Story$BroodingInBurrows = {$: 5};
var $author$project$Domain$Story$Compensation = {$: 8};
var $author$project$Domain$Story$DragonflyBoom = {$: 18};
var $author$project$Domain$Story$EcosystemRecovered = {$: 25};
var $author$project$Domain$Progress$Eradicated = 3;
var $author$project$Domain$Story$EradicationAchieved = {$: 22};
var $author$project$Domain$Story$EradicationConfirmed = {$: 24};
var $author$project$Domain$Story$EveryTime = 1;
var $author$project$Domain$Story$FirstPoint = {$: 2};
var $author$project$Domain$Story$JuvenileRelease = {$: 6};
var $author$project$Domain$Progress$LowDensity = 2;
var $author$project$Domain$Story$LowDensityReached = {$: 9};
var $author$project$Domain$Story$MurkyWater = {$: 16};
var $author$project$Domain$Story$NativeLost = function (a) {
	return {$: 20, a: a};
};
var $author$project$Domain$Story$PlantsReturning = {$: 15};
var $author$project$Domain$Story$SpringAwakening = {$: 4};
var $author$project$Domain$Story$StragglersFound = {$: 23};
var $author$project$Domain$Story$WaterClearing = {$: 17};
var $author$project$Domain$Story$WinterDormancy = {$: 3};
var $author$project$Domain$Progress$Eradicate = 1;
var $author$project$Domain$Progress$Recover = 0;
var $author$project$Domain$Progress$aim = function (site) {
	if (!site) {
		return 0;
	} else {
		return 1;
	}
};
var $author$project$Domain$Catches$ByDerby = 5;
var $author$project$Domain$Catches$ByDigging = 3;
var $author$project$Domain$Catches$ByHand = 0;
var $author$project$Domain$Catches$ByNet = 1;
var $author$project$Domain$Catches$allMeans = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6]);
var $author$project$Domain$Catches$entry = F2(
	function (means, _v0) {
		var c = _v0;
		switch (means) {
			case 0:
				return c.bV;
			case 1:
				return c.b1;
			case 2:
				return c.bz;
			case 3:
				return c.bG;
			case 4:
				return c.cj;
			case 5:
				return c.bF;
			default:
				return c.bI;
		}
	});
var $author$project$Domain$Catches$got = F2(
	function (means, c) {
		return A2($author$project$Domain$Catches$entry, means, c).aJ;
	});
var $author$project$Domain$Catches$census = function (c) {
	return A3(
		$elm$core$List$foldl,
		function (means) {
			return $author$project$Domain$Crayfish$add(
				A2($author$project$Domain$Catches$got, means, c));
		},
		$author$project$Domain$Crayfish$empty,
		$author$project$Domain$Catches$allMeans);
};
var $author$project$Domain$Catches$total = A2($elm$core$Basics$composeR, $author$project$Domain$Catches$census, $author$project$Domain$Crayfish$total);
var $author$project$Domain$World$totalCaught = function (w) {
	return $author$project$Domain$Catches$total(w.da);
};
var $author$project$Domain$World$applyStory = F2(
	function (s, w) {
		switch (s.$) {
			case 26:
				var r = s.a;
				return _Utils_update(
					w,
					{
						b6: A2($elm$core$List$cons, r, w.b6),
						al: $author$project$Domain$World$seasonStartOf(w)
					});
			case 23:
				return _Utils_update(
					w,
					{
						aQ: {
							da: $author$project$Domain$World$totalCaught(w),
							hs: 0,
							ap: w.aQ.ap
						}
					});
			default:
				return w;
		}
	});
var $author$project$Domain$Progress$Declining = 1;
var $author$project$Domain$Progress$HighDensity = 0;
var $author$project$Domain$Progress$phase = function (_v0) {
	var initialAdults = _v0.hY;
	var adults = _v0.hf;
	var total = _v0.ci;
	var ratio = adults / A2($elm$core$Basics$max, 1, initialAdults);
	return (total <= 0) ? 3 : ((ratio < 0.1) ? 2 : ((ratio < 0.5) ? 1 : 0));
};
var $author$project$Domain$World$currentPhase = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return $author$project$Domain$Progress$phase(
		{hf: t.hf, hY: w.hY, ci: t.ci});
};
var $author$project$Domain$World$eradicated = function (w) {
	var _v0 = $author$project$Domain$Progress$aim(w.k);
	if (!_v0) {
		return $author$project$Domain$World$currentPhase(w) === 3;
	} else {
		return A2($elm$core$List$member, $author$project$Domain$Story$EradicationConfirmed, w.ai);
	}
};
var $author$project$Domain$Crayfish$releaseWindows = _List_fromArray(
	[
		{bk: 260, ch: 340},
		{bk: 60, ch: 150}
	]);
var $author$project$Domain$Crayfish$isBreedingRelease = function (doy) {
	return A2(
		$elm$core$List$any,
		function (w) {
			return (_Utils_cmp(doy, w.bk) > -1) && (_Utils_cmp(doy, w.ch) < 1);
		},
		$author$project$Domain$Crayfish$releaseWindows);
};
var $author$project$Domain$Natives$label = function (n) {
	switch (n) {
		case 0:
			return 'メダカ';
		case 1:
			return 'フナ';
		case 2:
			return 'ドジョウ';
		case 3:
			return 'ゲンゴロウ';
		case 4:
			return 'ミズカマキリ';
		case 5:
			return 'トンボ(ヤゴ)';
		default:
			return 'マルタニシ';
	}
};
var $author$project$Domain$Progress$recoveryGoals = F2(
	function (site, _v0) {
		var plantCover = _v0.gz;
		var natives = _v0.ic;
		var nativeGoal = function (n) {
			return {
				df: A2($author$project$Domain$Natives$get, n, natives),
				ep: $author$project$Domain$Natives$label(n),
				dZ: A2(
					$author$project$Domain$Natives$target,
					$author$project$Domain$Pond$roominess(site),
					n),
				fd: '匹'
			};
		};
		return _List_fromArray(
			[
				{df: plantCover * 100, ep: '水草の被度', dZ: 35, fd: '%'},
				nativeGoal(0),
				nativeGoal(5),
				nativeGoal(3),
				nativeGoal(4)
			]);
	});
var $author$project$Domain$World$goals = function (w) {
	return A2(
		$author$project$Domain$Progress$recoveryGoals,
		w.k,
		{
			ic: w.ic,
			gz: $author$project$Domain$World$plantCover(w)
		});
};
var $author$project$Domain$Progress$recovered = $elm$core$List$all(
	function (g) {
		return _Utils_cmp(g.df, g.dZ) > -1;
	});
var $author$project$Domain$World$observe = function (w) {
	return {
		da: $author$project$Domain$World$totalCaught(w),
		ic: w.ic,
		cN: $author$project$Domain$World$currentPhase(w),
		gz: $author$project$Domain$World$plantCover(w),
		eW: $author$project$Domain$Progress$recovered(
			$author$project$Domain$World$goals(w))
	};
};
var $author$project$Domain$Skill$caughtFor = F2(
	function (site, n) {
		if (site === 1) {
			return (15 * n) + ((4 * n) * (n - 1));
		} else {
			return 200 * n;
		}
	});
var $author$project$Domain$Skill$pointsFrom = F2(
	function (site, caught) {
		var count = function (n) {
			count:
			while (true) {
				if (_Utils_cmp(
					caught,
					A2($author$project$Domain$Skill$caughtFor, site, n + 1)) > -1) {
					var $temp$n = n + 1;
					n = $temp$n;
					continue count;
				} else {
					return n;
				}
			}
		};
		return count(0);
	});
var $author$project$Domain$World$pointsEarned = function (w) {
	return w.eb + A2(
		$author$project$Domain$Skill$pointsFrom,
		w.k,
		$author$project$Domain$World$totalCaught(w));
};
var $author$project$Domain$Progress$quietDays = 30;
var $author$project$Domain$Story$Once = 0;
var $author$project$Domain$Story$recurrence = function (story) {
	switch (story.$) {
		case 20:
			return 1;
		case 19:
			return 1;
		case 21:
			return 1;
		case 11:
			return 1;
		case 7:
			return 1;
		case 12:
			return 1;
		case 23:
			return 1;
		case 26:
			return 1;
		default:
			return 0;
	}
};
var $author$project$Domain$Story$SeasonEnded = function (a) {
	return {$: 26, a: a};
};
var $author$project$Domain$Trouble$BareAutumn = 1;
var $author$project$Domain$Trouble$DeepOnesLeft = 4;
var $author$project$Domain$Trouble$HardToFind = 7;
var $author$project$Domain$Trouble$InsectsFading = 6;
var $author$project$Domain$Trouble$MothersHidden = 0;
var $author$project$Domain$Trouble$ShootsEaten = 2;
var $author$project$Domain$Trouble$SmallOnesLeft = 5;
var $author$project$Domain$Trouble$StillMany = 3;
var $author$project$Domain$Trouble$all = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6, 7]);
var $author$project$Domain$Trouble$arising = F2(
	function (s, trouble) {
		switch (trouble) {
			case 0:
				return ((s.dS === 1) || (s.dS === 2)) && (s.fv >= 10);
			case 1:
				return (s.dS === 2) && (s.gz < 0.06);
			case 2:
				return ((!s.dS) || (s.dS === 1)) && ((s.gz < 0.1) && ((s.gA < 0.01) && (s.a_ >= 0.4)));
			case 3:
				return (_Utils_cmp(s.da, 0.7 * s.hs) > -1) && ((s.fq >= 0.9) && (s.a_ >= 0.5));
			case 4:
				return (s.a_ >= 0.2) && (_Utils_cmp(s.fC, 0.85 * s.gO) > -1);
			case 5:
				return (s.a_ < 0.8) && ((s.a_ > 0.05) && (s.fV <= 0.25));
			case 6:
				return (s.fj > 0) && ((s.fj < 4) && ((s.g9 >= 0.3) && (s.gz < 0.1)));
			default:
				return (s.a_ > 0) && (s.a_ <= 0.25);
		}
	});
var $author$project$Domain$Trouble$choose = F2(
	function (recent, signs) {
		return A2(
			$elm$core$List$take,
			2,
			A2(
				$elm$core$List$filter,
				function (t) {
					return A2($author$project$Domain$Trouble$arising, signs, t) && (!A2($elm$core$List$member, t, recent));
				},
				$author$project$Domain$Trouble$all));
	});
var $author$project$Domain$Calendar$yesterday = function (_v0) {
	var d = _v0;
	return A2($elm$core$Basics$max, 0, d - 1);
};
var $author$project$Domain$Calendar$isSeasonStart = function (date) {
	return !_Utils_eq(
		$author$project$Domain$Calendar$season(date),
		$author$project$Domain$Calendar$season(
			$author$project$Domain$Calendar$yesterday(date)));
};
var $author$project$Domain$Catches$since = F2(
	function (_v0, _v1) {
		var before = _v0;
		var now = _v1;
		var diff = function (f) {
			return {
				ap: A2(
					$elm$core$Basics$max,
					0,
					f(now).ap - f(before).ap),
				aJ: A2(
					$author$project$Domain$Crayfish$sub,
					f(now).aJ,
					f(before).aJ)
			};
		};
		return {
			bz: diff(
				function ($) {
					return $.bz;
				}),
			bF: diff(
				function ($) {
					return $.bF;
				}),
			bG: diff(
				function ($) {
					return $.bG;
				}),
			bI: diff(
				function ($) {
					return $.bI;
				}),
			bV: diff(
				function ($) {
					return $.bV;
				}),
			b1: diff(
				function ($) {
					return $.b1;
				}),
			cj: diff(
				function ($) {
					return $.cj;
				})
		};
	});
var $author$project$Domain$World$reportFor = F2(
	function (day, w) {
		return {
			da: A2($author$project$Domain$Catches$since, w.al.da, w.da),
			hs: $author$project$Domain$Calendar$daysElapsed(w.hq) - w.al.a0,
			fH: $author$project$Domain$World$markNow(w),
			hI: false,
			dS: $author$project$Domain$Calendar$season(day),
			gV: w.al.dA,
			iS: _List_Nil,
			hd: $author$project$Domain$Calendar$gameYear(day),
			he: $elm$core$Maybe$Nothing
		};
	});
var $author$project$Domain$Crayfish$adultsOf = F2(
	function (build, c) {
		return $elm$core$List$sum(
			A2(
				$elm$core$List$map,
				function (state) {
					return A2(
						$author$project$Domain$Crayfish$get,
						A2($author$project$Domain$Crayfish$Adult, build, state),
						c);
				},
				_List_fromArray(
					[0, 1, 2])));
	});
var $author$project$Domain$World$signs = F4(
	function (season, days, caught, w) {
		var ratio = F2(
			function (a, b) {
				return a / A2($elm$core$Basics$max, 1, b);
			});
		var crowd = F2(
			function (from, to) {
				var count = function (c) {
					return $author$project$Domain$Crayfish$active(
						A2($author$project$Domain$World$patchAt, c, w).a) + (0.3 * $author$project$Domain$Crayfish$immature(
						A2($author$project$Domain$World$patchAt, c, w).a));
				};
				var cells = A2(
					$elm$core$List$filter,
					function (c) {
						return (_Utils_cmp(
							$author$project$Domain$Pond$waterTile(c).by,
							from) > -1) && (_Utils_cmp(
							$author$project$Domain$Pond$waterTile(c).by,
							to) < 0);
					},
					$author$project$Domain$Pond$waterCells(w.k));
				return A2(
					ratio,
					$elm$core$List$sum(
						A2($elm$core$List$map, count, cells)),
					$elm$core$List$length(cells));
			});
		var census = $author$project$Domain$World$crayfishCensus(w);
		var adults = $author$project$Domain$Crayfish$adultsTotal(census);
		return {
			a_: A2(ratio, adults, w.hY),
			fq: A2(ratio, adults, w.al.hf),
			fv: A2(
				$elm$core$Maybe$withDefault,
				0,
				$elm$core$List$maximum(
					A2(
						$elm$core$List$map,
						A2(
							$elm$core$Basics$composeR,
							function ($) {
								return $.a;
							},
							$author$project$Domain$Crayfish$brooding),
						A2(
							$elm$core$List$filter,
							function (h) {
								return _Utils_cmp(h.a0, w.al.a0) > -1;
							},
							w.a3)))),
			da: caught,
			hs: days,
			fC: A2(crowd, 0.4, 1),
			fV: A2(
				ratio,
				A2($author$project$Domain$Crayfish$adultsOf, 1, census),
				adults),
			gz: $author$project$Domain$World$plantCover(w),
			gA: $author$project$Domain$World$plantCover(w) - w.al.gz,
			dS: season,
			gO: A2(crowd, 0, 0.4),
			fj: A2($author$project$Domain$Natives$get, 4, w.ic),
			g9: A2($author$project$Domain$Natives$get, 4, w.al.ic) - A2($author$project$Domain$Natives$get, 4, w.ic)
		};
	});
var $author$project$Domain$Progress$years = function (site) {
	if (!site) {
		return 5;
	} else {
		return 3;
	}
};
var $author$project$Domain$World$seasonReport = function (w) {
	if ($author$project$Domain$Calendar$isSeasonStart(w.hq)) {
		var report = A2(
			$author$project$Domain$World$reportFor,
			$author$project$Domain$Calendar$yesterday(w.hq),
			w);
		return _List_fromArray(
			[
				$author$project$Domain$Story$SeasonEnded(
				_Utils_update(
					report,
					{
						hI: _Utils_eq(
							report.hd,
							$author$project$Domain$Progress$years(w.k) + 1) && (!report.dS),
						iS: A2(
							$author$project$Domain$Trouble$choose,
							A2(
								$elm$core$List$concatMap,
								function ($) {
									return $.iS;
								},
								A2($elm$core$List$take, 3, w.b6)),
							A4(
								$author$project$Domain$World$signs,
								report.dS,
								report.hs,
								$author$project$Domain$Catches$total(report.da),
								w)),
						he: A2(
							$elm$core$Maybe$andThen,
							function (r) {
								return _Utils_eq(r.hs, report.hs) ? $elm$core$Maybe$Just(r.da) : $elm$core$Maybe$Nothing;
							},
							$elm$core$List$head(
								A2($elm$core$List$drop, 3, w.b6)))
					}))
			]);
	} else {
		return _List_Nil;
	}
};
var $author$project$Domain$World$when = F2(
	function (cond, s) {
		return cond ? _List_fromArray(
			[s]) : _List_Nil;
	});
var $author$project$Domain$World$narrate = F3(
	function (before, w, extra) {
		var totals = $author$project$Domain$World$crayfishTotals(w);
		var temperature = $author$project$Domain$World$waterTemperature(w);
		var repeatable = function (s) {
			return $author$project$Domain$Story$recurrence(s) === 1;
		};
		var doy = $author$project$Domain$Calendar$dayOfYear(w.hq);
		var after = $author$project$Domain$World$observe(w);
		var candidates = $elm$core$List$concat(
			_List_fromArray(
				[
					A2(
					$author$project$Domain$World$when,
					$author$project$Domain$World$pointsEarned(w) > 0,
					$author$project$Domain$Story$FirstPoint),
					A2($author$project$Domain$World$when, (temperature < 10) && (doy > 300), $author$project$Domain$Story$WinterDormancy),
					A2($author$project$Domain$World$when, (temperature > 15) && ((doy > 60) && (doy < 180)), $author$project$Domain$Story$SpringAwakening),
					A2($author$project$Domain$World$when, doy === 245, $author$project$Domain$Story$BroodingInBurrows),
					A2($author$project$Domain$World$when, doy === 276, $author$project$Domain$Story$JuvenileRelease),
					A2(
					$author$project$Domain$World$when,
					(_Utils_cmp(totals.hf, 0.5 * w.hY) < 0) && ((_Utils_cmp(totals.en, 2.5 * totals.hf) > 0) && (!$author$project$Domain$Crayfish$isBreedingRelease(doy))),
					$author$project$Domain$Story$Compensation),
					A2($author$project$Domain$World$when, (after.cN === 2) || (after.cN === 3), $author$project$Domain$Story$LowDensityReached),
					A2($author$project$Domain$World$when, after.gz >= 0.15, $author$project$Domain$Story$PlantsReturning),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$Calendar$daysElapsed(w.hq) >= 20) && ($author$project$Domain$World$transparency(w) < 40),
					$author$project$Domain$Story$MurkyWater),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$World$transparency(w) >= 80) && ((temperature >= 20) && (A2($elm$core$List$member, $author$project$Domain$Story$MurkyWater, w.ai) && _Utils_eq(w.fh, $author$project$Domain$Water$Full))),
					$author$project$Domain$Story$WaterClearing),
					A2(
					$author$project$Domain$World$when,
					_Utils_cmp(
						A2($author$project$Domain$Natives$get, 5, after.ic),
						500 * $author$project$Domain$World$room(w)) > -1,
					$author$project$Domain$Story$DragonflyBoom),
					function () {
					var _v0 = $author$project$Domain$Progress$aim(w.k);
					if (!_v0) {
						return _Utils_ap(
							A2($author$project$Domain$World$when, after.cN === 3, $author$project$Domain$Story$EradicationAchieved),
							A2($author$project$Domain$World$when, after.eW, $author$project$Domain$Story$EcosystemRecovered));
					} else {
						return ((_Utils_cmp(w.aQ.hs, $author$project$Domain$Progress$quietDays) < 0) || $author$project$Domain$World$eradicated(w)) ? _List_Nil : ((totals.ci > 0) ? _List_fromArray(
							[$author$project$Domain$Story$StragglersFound]) : _List_fromArray(
							[$author$project$Domain$Story$EradicationConfirmed]));
					}
				}(),
					A2(
					$elm$core$List$map,
					$author$project$Domain$Story$NativeLost,
					A2(
						$elm$core$List$filter,
						function (n) {
							return (A2($author$project$Domain$Natives$get, n, before.ic) > 0) && (A2($author$project$Domain$Natives$get, n, after.ic) <= 0);
						},
						$author$project$Domain$Natives$all)),
					$author$project$Domain$World$seasonReport(w)
				]));
		var fresh = A2(
			$elm$core$List$filter,
			function (s) {
				return repeatable(s) || (!A2($elm$core$List$member, s, w.ai));
			},
			_Utils_ap(extra, candidates));
		return _Utils_Tuple2(
			A3(
				$elm$core$List$foldl,
				$author$project$Domain$World$applyStory,
				_Utils_update(
					w,
					{
						ai: _Utils_ap(
							w.ai,
							A2(
								$elm$core$List$filter,
								A2($elm$core$Basics$composeL, $elm$core$Basics$not, repeatable),
								fresh))
					}),
				fresh),
			fresh);
	});
var $author$project$Domain$Management$chargeOf = F2(
	function (charged, crew) {
		return crew.dg;
	});
var $author$project$Domain$Management$rechargeSpeed = function (crew) {
	return 0.55 + (0.15 * crew.fg);
};
var $author$project$Domain$Management$setCharge = F3(
	function (charged, c, crew) {
		return _Utils_update(
			crew,
			{dg: c});
	});
var $author$project$Domain$Management$recharge = function (crew) {
	var speed = $author$project$Domain$Management$rechargeSpeed(crew);
	var step = F2(
		function (charged, acc) {
			var spec = $author$project$Domain$Management$chargeSpec(charged);
			var c = A2($author$project$Domain$Management$chargeOf, charged, crew);
			if (_Utils_cmp(c.aU, spec.cJ) > -1) {
				return acc;
			} else {
				var p = c.b5 + (speed / spec.dQ);
				return (p >= 1) ? A3(
					$author$project$Domain$Management$setCharge,
					charged,
					{
						b5: (_Utils_cmp(c.aU + 1, spec.cJ) > -1) ? 0 : (p - 1),
						aU: c.aU + 1
					},
					acc) : A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{b5: p}),
					acc);
			}
		});
	return A3(
		$elm$core$List$foldl,
		step,
		crew,
		_List_fromArray(
			[0]));
};
var $author$project$Domain$Skill$DrainingTogether = 15;
var $author$project$Domain$World$KaiboriPlan = 0;
var $author$project$Domain$Story$KaiboriStarted = {$: 10};
var $author$project$Domain$Management$OutOfSeason = function (a) {
	return {$: 5, a: a};
};
var $elm$core$Result$andThen = F2(
	function (callback, result) {
		if (!result.$) {
			var value = result.a;
			return callback(value);
		} else {
			var msg = result.a;
			return $elm$core$Result$Err(msg);
		}
	});
var $author$project$Domain$Calendar$within = F2(
	function (_v0, date) {
		var from = _v0.a;
		var to = _v0.b;
		var doy = $author$project$Domain$Calendar$dayOfYear(date);
		return (_Utils_cmp(from, to) < 1) ? ((_Utils_cmp(doy, from) > -1) && (_Utils_cmp(doy, to) < 1)) : ((_Utils_cmp(doy, from) > -1) || (_Utils_cmp(doy, to) < 1));
	});
var $author$project$Domain$Water$kaiboriSeason = function (date) {
	return A2(
		$author$project$Domain$Calendar$within,
		_Utils_Tuple2(288, 59),
		date);
};
var $elm$core$Result$map = F2(
	function (func, ra) {
		if (!ra.$) {
			var a = ra.a;
			return $elm$core$Result$Ok(
				func(a));
		} else {
			var e = ra.a;
			return $elm$core$Result$Err(e);
		}
	});
var $author$project$Domain$Management$WaterBusy = {$: 6};
var $author$project$Domain$World$requireWaterFull = function (w) {
	return _Utils_eq(w.fh, $author$project$Domain$Water$Full) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err($author$project$Domain$Management$WaterBusy);
};
var $author$project$Domain$World$startKaibori = function (w) {
	return A2(
		$elm$core$Result$map,
		function (_v2) {
			return _Utils_Tuple2(
				_Utils_update(
					w,
					{
						bY: 0,
						cE: A2(
							$elm$core$List$cons,
							$author$project$Domain$Calendar$gameYear(w.hq),
							w.cE),
						fh: $author$project$Domain$Water$Draining(0)
					}),
				_List_fromArray(
					[$author$project$Domain$Story$KaiboriStarted]));
		},
		A2(
			$elm$core$Result$andThen,
			function (_v1) {
				return A2(
					$elm$core$List$member,
					$author$project$Domain$Calendar$gameYear(w.hq),
					w.cE) ? $elm$core$Result$Err(
					$author$project$Domain$Management$OutOfSeason('池干しは1シーズンに1回までです。池の生きものや農業への影響も考えましょう')) : $elm$core$Result$Ok(0);
			},
			A2(
				$elm$core$Result$andThen,
				function (_v0) {
					return $author$project$Domain$Water$kaiboriSeason(w.hq) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err(
						$author$project$Domain$Management$OutOfSeason('池干しは、農業用水を使わない10月中旬〜2月にしかできません'));
				},
				$author$project$Domain$World$requireWaterFull(w))));
};
var $elm$core$Result$toMaybe = function (result) {
	if (!result.$) {
		var v = result.a;
		return $elm$core$Maybe$Just(v);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$World$refreshPlan = function (w) {
	var year = $author$project$Domain$Calendar$gameYear(w.hq);
	return (_Utils_eq(w.bp, $elm$core$Maybe$Nothing) && (A2($author$project$Domain$World$knows, 15, w) && ((!A2($elm$core$List$member, year, w.cD)) && (!_Utils_eq(
		$elm$core$Result$toMaybe(
			$author$project$Domain$World$startKaibori(w)),
		$elm$core$Maybe$Nothing))))) ? _Utils_update(
		w,
		{
			cD: A2($elm$core$List$cons, year, w.cD),
			bp: $elm$core$Maybe$Just(0)
		}) : w;
};
var $author$project$Domain$Catches$effort = F2(
	function (means, c) {
		return A2($author$project$Domain$Catches$entry, means, c).ap;
	});
var $author$project$Domain$World$watchQuiet = function (w) {
	var effort = $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (means) {
				return A2($author$project$Domain$Catches$effort, means, w.da);
			},
			$author$project$Domain$Catches$allMeans));
	var before = w.aQ;
	var looked = (_Utils_cmp(effort, before.ap) > 0) && (_Utils_eq(w.fh, $author$project$Domain$Water$Full) && ($author$project$Domain$Crayfish$activity(
		$author$project$Domain$World$waterTemperature(w)) >= 0.3));
	return (($author$project$Domain$World$totalCaught(w) - before.da) >= 0.5) ? _Utils_update(
		w,
		{
			aQ: {
				da: $author$project$Domain$World$totalCaught(w),
				hs: 0,
				ap: effort
			}
		}) : (looked ? _Utils_update(
		w,
		{
			aQ: _Utils_update(
				before,
				{hs: before.hs + 1, ap: effort})
		}) : _Utils_update(
		w,
		{
			aQ: _Utils_update(
				before,
				{ap: effort})
		}));
};
var $author$project$Domain$Calendar$isWeekStart = function (_v0) {
	var d = _v0;
	return !A2($elm$core$Basics$modBy, 7, d);
};
var $author$project$Domain$World$weekly = function (w) {
	return $author$project$Domain$Calendar$isWeekStart(w.hq) ? $author$project$Domain$World$recordSnapshot(w) : w;
};
var $author$project$Domain$World$step = function (world) {
	var before = $author$project$Domain$World$observe(world);
	var _v0 = $author$project$Domain$World$stepEcology(world);
	var w1 = _v0.a;
	var ecoStories = _v0.b;
	var w2 = $author$project$Domain$World$watchQuiet(
		$author$project$Domain$World$weekly(
			$author$project$Domain$World$clubSearch(
				$author$project$Domain$World$readyTraps(
					_Utils_update(
						w1,
						{
							ao: $author$project$Domain$Management$recharge(w1.ao),
							a1: $author$project$Domain$Disturbance$calmDown(w1.a1)
						})))));
	return A2(
		$elm$core$Tuple$mapFirst,
		$author$project$Domain$World$refreshPlan,
		A3($author$project$Domain$World$narrate, before, w2, ecoStories));
};
var $author$project$Main$advance = F2(
	function (dt, model) {
		if ($author$project$Main$running(model)) {
			var progress = model.bg + ((A2($elm$core$Basics$min, 250, dt) / 1000) * $author$project$Main$daysPerSecond);
			if (progress >= 1) {
				var _v0 = $author$project$Domain$World$step(model.h);
				var world = _v0.a;
				var stories = _v0.b;
				return A2(
					$author$project$Main$receive,
					stories,
					_Utils_update(
						model,
						{bg: progress - 1, h: world}));
			} else {
				return _Utils_update(
					model,
					{bg: progress});
			}
		} else {
			return model;
		}
	});
var $author$project$Main$age = F2(
	function (dt, model) {
		return _Utils_update(
			model,
			{
				aw: A2(
					$elm$core$List$filter,
					function (p) {
						return p.J < 1500;
					},
					A2(
						$elm$core$List$map,
						function (p) {
							return _Utils_update(
								p,
								{J: p.J + dt});
						},
						model.aw)),
				Y: A2(
					$elm$core$Maybe$andThen,
					function (t) {
						return (t.J > 3500) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(t);
					},
					A2(
						$elm$core$Maybe$map,
						function (t) {
							return _Utils_update(
								t,
								{J: t.J + dt});
						},
						model.Y))
			});
	});
var $author$project$Domain$Command$Gather = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Skill$BurrowDigging = 4;
var $author$project$Domain$Story$CarpReleased = {$: 13};
var $author$project$Domain$Management$Catch = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Management$InsideFence = {$: 12};
var $author$project$Domain$Management$NoTrapHere = {$: 9};
var $author$project$Domain$Management$TrapAlreadyThere = {$: 10};
var $author$project$Domain$World$burrowedAt = F2(
	function (i, w) {
		var c = A2($author$project$Domain$World$patchAt, i, w).a;
		return $author$project$Domain$Crayfish$burrowed(c) + $author$project$Domain$Crayfish$brooding(c);
	});
var $author$project$Domain$World$digSign = 0.05;
var $author$project$Domain$Story$CatchRules = {$: 14};
var $author$project$Domain$Skill$FishingDay = 12;
var $author$project$Domain$Story$FishingDayHeld = function (a) {
	return {$: 21, a: a};
};
var $author$project$Domain$World$fishingDerby = function (w) {
	var dd = $author$project$Domain$World$drawdownNow(w);
	var act = $author$project$Domain$Crayfish$activity(
		$author$project$Domain$World$waterTemperature(w));
	var _v0 = A2(
		$author$project$Domain$World$mapWaterWithCatch,
		F2(
			function (t, p) {
				if ((t.dV !== 2) && (!_Utils_eq(
					A2($author$project$Domain$Pond$footing, dd, t),
					$author$project$Domain$Pond$Exposed))) {
					var c = p.a;
					var caught = A2(
						$author$project$Domain$Crayfish$map,
						F2(
							function (cl, v) {
								if ((cl.$ === 2) && (!cl.b)) {
									var _v2 = cl.b;
									return ((v * 0.3) * act) * A3(
										$author$project$Domain$Crayfish$catchRate,
										2,
										{fp: 1, cC: 0},
										cl);
								} else {
									return 0;
								}
							}),
						c);
					return _Utils_Tuple2(
						_Utils_update(
							p,
							{
								a: A2($author$project$Domain$Crayfish$sub, c, caught)
							}),
						caught);
				} else {
					return _Utils_Tuple2(p, $author$project$Domain$Crayfish$empty);
				}
			}),
		w.n);
	var patches = _v0.a;
	var got = _v0.b;
	return _Utils_Tuple2(
		_Utils_update(
			w,
			{
				da: A3($author$project$Domain$Catches$record, 5, got, w.da),
				n: patches
			}),
		A2(
			$elm$core$List$cons,
			$author$project$Domain$Story$FishingDayHeld(
				{
					da: $elm$core$Basics$round(
						$author$project$Domain$Crayfish$total(got)),
					h1: $author$project$Domain$Skill$people(12)
				}),
			A2($elm$core$List$member, $author$project$Domain$Story$CatchRules, w.ai) ? _List_Nil : _List_fromArray(
				[$author$project$Domain$Story$CatchRules])));
};
var $author$project$Domain$Management$Bare = 0;
var $author$project$Domain$Skill$DipNetting = 2;
var $author$project$Domain$Management$Net = 1;
var $author$project$Domain$World$hand = function (w) {
	return A2($author$project$Domain$World$knows, 2, w) ? 1 : 0;
};
var $author$project$Domain$World$handMeans = function (h) {
	if (!h) {
		return 0;
	} else {
		return 1;
	}
};
var $author$project$Domain$Management$DipNet = 1;
var $author$project$Domain$Management$handTool = function (hand) {
	if (!hand) {
		return 0;
	} else {
		return 1;
	}
};
var $author$project$Domain$Management$AlreadyLearned = {$: 0};
var $author$project$Domain$Management$NeedsSkill = function (a) {
	return {$: 2, a: a};
};
var $author$project$Domain$Management$NotEnoughPoints = function (a) {
	return {$: 3, a: a};
};
var $author$project$Domain$Management$NotTaughtHere = {$: 1};
var $author$project$Domain$Skill$CageNetwork = 8;
var $author$project$Domain$Skill$ManyCages = 7;
var $author$project$Domain$Skill$MoreCages = 6;
var $author$project$Domain$Skill$WeedFence = 16;
var $author$project$Domain$Skill$advanced = _List_fromArray(
	[6, 9, 7, 10, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]);
var $author$project$Domain$Skill$CageTrapping = 5;
var $author$project$Domain$Skill$basics = _List_fromArray(
	[0, 1, 2, 3, 4, 5]);
var $author$project$Domain$Skill$all = function (site) {
	if (site === 1) {
		return $author$project$Domain$Skill$basics;
	} else {
		return _Utils_ap($author$project$Domain$Skill$basics, $author$project$Domain$Skill$advanced);
	}
};
var $author$project$Domain$Skill$Community = 2;
var $author$project$Domain$Skill$Node = F6(
	function (branch, parent, cost, icon, label, description) {
		return {fu: branch, fB: cost, fF: description, fR: icon, ep: label, gx: parent};
	});
var $author$project$Domain$Skill$Restoring = 3;
var $author$project$Domain$Skill$Searching = 0;
var $author$project$Domain$Skill$Trapping = 1;
var $author$project$Domain$Skill$joining = function (skill) {
	return '協力者が' + ($elm$core$String$fromInt(
		$author$project$Domain$Skill$people(skill)) + '人増える。');
};
var $author$project$Domain$Skill$metres = function (squares) {
	return $elm$core$String$fromInt(
		$elm$core$Basics$round(2.5 * squares));
};
var $author$project$Domain$Skill$moreCages = function (step) {
	return 'かご罠を' + ($elm$core$String$fromInt($author$project$Domain$Management$cagesPerStep) + ('個増やし、合わせて' + ($elm$core$String$fromInt(step * $author$project$Domain$Management$cagesPerStep) + '個にする。')));
};
var $author$project$Domain$Skill$moreCarp = function (step) {
	return 'コイをさらに' + ($elm$core$String$fromInt($author$project$Domain$Restoring$carpReleased) + ('匹放す（放した数は合わせて' + ($elm$core$String$fromInt(step * $author$project$Domain$Restoring$carpReleased) + '匹）。食べられる稚ザリが増えるぶん、水の濁りと、水草・水生昆虫・貝への害も大きくなる。取り除けるのは、池干しのときだけ。')));
};
var $author$project$Domain$Restoring$tubs = 3;
var $author$project$Domain$Skill$node = function (skill) {
	switch (skill) {
		case 0:
			return A6($author$project$Domain$Skill$Node, 0, $elm$core$Maybe$Nothing, 1, '✋', '手際よく I', '探って捕るときの手際がよくなり、1回に捕れる数の上限が、始めの1.5倍になる。ザリガニが多いほど効く。');
		case 1:
			return A6(
				$author$project$Domain$Skill$Node,
				0,
				$elm$core$Maybe$Just(0),
				2,
				'💪',
				'手際よく II',
				'1回に捕れる数の上限が、始めの3倍になる。');
		case 2:
			return A6(
				$author$project$Domain$Skill$Node,
				0,
				$elm$core$Maybe$Just(1),
				2,
				'🥅',
				'たも網',
				'手づかみの技を磨いた先の道具。手づかみの代わりに、たも網で探る。1回に捕れる数の上限が4倍になり、稚ザリもまとめてすくえる。岸から、少し深い所にも届く。');
		case 3:
			return A6(
				$author$project$Domain$Skill$Node,
				0,
				$elm$core$Maybe$Just(2),
				2,
				'👀',
				'隠れ場所を読む',
				'石や水草の陰など、ザリガニのいそうな所が分かり、1.5倍見つけやすくなる。数が減ってきたときほど効く。');
		case 4:
			return A6($author$project$Domain$Skill$Node, 0, $elm$core$Maybe$Nothing, 5, '⛏️', '巣穴掘り', '水ぎわに入り、シャベルで巣穴を掘る。冬ごもりの個体や、巣穴にいる抱卵メスは、罠にも網にもほとんど入らない。巣穴のある浅い所を探ると、準備ができていれば先に掘る。');
		case 5:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Nothing,
				4,
				'🪤',
				'かご罠',
				'かご罠' + ($elm$core$String$fromInt($author$project$Domain$Management$cagesPerStep) + '個を、協力者が岸辺に置く。餌で誘って捕り、大きな個体ほどよく入る。捕れたザリガニは協力者が毎日回収する。ドラッグで場所を変えられる。'));
		case 6:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(5),
				2,
				'➕',
				'罠を増やす I',
				$author$project$Domain$Skill$moreCages(2) + '罠の性能は変わらないが、池の広い範囲で捕れる。');
		case 7:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(6),
				3,
				'➕',
				'罠を増やす II',
				$author$project$Domain$Skill$moreCages(3) + '岸のすき間が、さらに埋まる。');
		case 8:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(7),
				4,
				'➕',
				'罠を増やす III',
				$author$project$Domain$Skill$moreCages(4) + '約9mおきに並び、岸のどこにいても近くに罠がある。');
		case 9:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(5),
				2,
				'🔧',
				'罠の改良 I',
				'すべての罠の餌を、においの強い魚のあらに変える。ザリガニを誘う力と、罠に入る割合が1.6倍になる。');
		case 10:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(9),
				2,
				'🔧',
				'罠の改良 II',
				'すべての罠の内側に、目の細かい網（5mm目）を張る。逃げていたMサイズ（2.5倍）や、Sサイズと稚ザリ（1.9倍）が、罠に残るようになる。それでも、罠だけで根絶するのはむずかしい。');
		case 11:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(10),
				4,
				'🔧',
				'罠の改良 III',
				'まわりにザリガニが多い罠' + ($elm$core$String$fromInt($author$project$Domain$Management$conversionSet) + '個を、2部屋の罠に作り変える。明るい部屋の餌で誘い、暗い部屋へ移った個体は戻れない。入口の部屋がいつも空いているので、続けてたくさん捕れる。（実物の使用には都道府県の特別採捕許可が必要）'));
		case 12:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Nothing,
				1,
				'🎣',
				'釣り大会',
				'1度だけの催し。習得したその場で開き、岸辺の大きな個体をまとめて釣る。' + ($author$project$Domain$Skill$joining(12) + '水温が低い11月下旬〜3月は開けない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。'));
		case 13:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Just(12),
				2,
				'👥',
				'駆除の会',
				$author$project$Domain$Skill$joining(13) + '毎日、協力者2人に1回ぶん、浅場を手づかみで探ってくれる。協力者が多いほど、巣穴掘りの準備も速くなる。');
		case 14:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Just(13),
				2,
				'📊',
				'生息数の推定',
				'捕った数と手間の記録から、残っているザリガニの数を推定する。画面の上端・レポート・グラフに出て、週に1回更新される。');
		case 15:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Just(13),
				5,
				'🚰',
				'池干しと駆除',
				'ため池を管理する人たちと話し合い、池干し（底の泥を出して水をためる量を保つための作業）に合わせて駆除できるようにする。10月中旬に、この冬に行うかを聞かれる。大勢の手が要るので仲間を集め、' + $author$project$Domain$Skill$joining(15));
		case 16:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Nothing,
				3,
				'🥬',
				'水草の囲い',
				'協力者が、浅場の1か所（約' + ($author$project$Domain$Skill$metres($author$project$Domain$Restoring$plotWidth) + ('×' + ($author$project$Domain$Skill$metres($author$project$Domain$Restoring$plotHeight) + 'm）を細かい網で囲い、水草の苗を植える。食べられずに育ち、池じゅうへ広がるもとになる。ドラッグで苗ごと動かせる。'))));
		case 17:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Just(16),
				2,
				'🪣',
				'避難ビオトープ',
				'池のそばに、水草を植えた容器を' + ($elm$core$String$fromInt($author$project$Domain$Restoring$tubs) + 'つ置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。'));
		case 18:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Nothing,
				1,
				'🐟',
				'コイの放流 I',
				'コイを' + ($elm$core$String$fromInt($author$project$Domain$Restoring$carpReleased) + '匹放す。稚ザリを食べるのでザリガニは減るが、コイも国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。取り除けるのは、池干しのときだけ。'));
		case 19:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Just(18),
				1,
				'🐟',
				'コイの放流 II',
				$author$project$Domain$Skill$moreCarp(2));
		case 20:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Just(19),
				1,
				'🐟',
				'コイの放流 III',
				$author$project$Domain$Skill$moreCarp(3));
		default:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Just(20),
				1,
				'🐟',
				'コイの放流 IV',
				$author$project$Domain$Skill$moreCarp(4));
	}
};
var $author$project$Domain$Skill$cost = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fB;
	});
var $author$project$Domain$World$derbyReady = function (w) {
	return A2(
		$elm$core$Result$andThen,
		function (_v0) {
			return ($author$project$Domain$Crayfish$activity(
				$author$project$Domain$World$waterTemperature(w)) < 0.3) ? $elm$core$Result$Err(
				$author$project$Domain$Management$OutOfSeason('水温が低く、釣れない季節です')) : $elm$core$Result$Ok(0);
		},
		$author$project$Domain$World$requireWaterFull(w));
};
var $author$project$Domain$Skill$label = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.ep;
	});
var $author$project$Domain$Skill$parent = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.gx;
	});
var $author$project$Domain$World$pointsLeft = function (w) {
	return $author$project$Domain$World$pointsEarned(w) - $elm$core$List$sum(
		A2($elm$core$List$map, $author$project$Domain$Skill$cost, w.a4));
};
var $author$project$Domain$World$learnable = F2(
	function (s, w) {
		var waiting = A2(
			$elm$core$Maybe$andThen,
			function (p) {
				return A2($author$project$Domain$World$knows, p, w) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(p);
			},
			$author$project$Domain$Skill$parent(s));
		var missing = $author$project$Domain$Skill$cost(s) - $author$project$Domain$World$pointsLeft(w);
		if (A2($author$project$Domain$World$knows, s, w)) {
			return $elm$core$Result$Err($author$project$Domain$Management$AlreadyLearned);
		} else {
			if (!A2(
				$elm$core$List$member,
				s,
				$author$project$Domain$Skill$all(w.k))) {
				return $elm$core$Result$Err($author$project$Domain$Management$NotTaughtHere);
			} else {
				if (!waiting.$) {
					var p = waiting.a;
					return $elm$core$Result$Err(
						$author$project$Domain$Management$NeedsSkill(
							$author$project$Domain$Skill$label(p)));
				} else {
					if (missing > 0) {
						return $elm$core$Result$Err(
							$author$project$Domain$Management$NotEnoughPoints(missing));
					} else {
						switch (s) {
							case 12:
								return $author$project$Domain$World$derbyReady(w);
							case 16:
								return $author$project$Domain$World$requireWaterFull(w);
							default:
								return ($author$project$Domain$Skill$carp(s) > 0) ? $author$project$Domain$World$requireWaterFull(w) : $elm$core$Result$Ok(0);
						}
					}
				}
			}
		}
	});
var $elm$core$Result$fromMaybe = F2(
	function (err, maybe) {
		if (!maybe.$) {
			var v = maybe.a;
			return $elm$core$Result$Ok(v);
		} else {
			return $elm$core$Result$Err(err);
		}
	});
var $author$project$Domain$World$movedFence = F3(
	function (from, to, w) {
		var b = $author$project$Domain$Pond$waterTile(to);
		var a = $author$project$Domain$Pond$waterTile(from);
		var far = F2(
			function (now, p) {
				return A2(
					$elm$core$Basics$max,
					$elm$core$Basics$abs(((p.cm - now.cm) - b.cm) + a.cm),
					$elm$core$Basics$abs(((p.cn - now.cn) - b.cn) + a.cn));
			});
		var nearest = function (now) {
			return A2(
				$elm$core$Maybe$map,
				$elm$core$Tuple$second,
				$elm$core$List$head(
					A2(
						$elm$core$List$sortBy,
						$elm$core$Tuple$first,
						A2(
							$elm$core$List$filter,
							function (_v0) {
								var d = _v0.a;
								return d <= 2;
							},
							A2(
								$elm$core$List$map,
								function (p) {
									return _Utils_Tuple2(
										A2(far, now, p),
										p.aF);
								},
								$author$project$Domain$World$plots(w.k))))));
		};
		return A2(
			$elm$core$Result$fromMaybe,
			$author$project$Domain$Management$NotShallow,
			A2(
				$elm$core$Maybe$andThen,
				nearest,
				$elm$core$List$head(
					A2(
						$elm$core$List$filter,
						function (p) {
							return _Utils_eq(p.aF, w.ae);
						},
						$author$project$Domain$World$plots(w.k)))));
	});
var $author$project$Domain$World$relocate = F2(
	function (cells, w) {
		var swap = F2(
			function (_v0, patches) {
				var a = _v0.a;
				var b = _v0.b;
				var plantAt = function (c) {
					return A2($author$project$Domain$WaterMap$get, c, patches).eT;
				};
				return A3(
					$author$project$Domain$WaterMap$update,
					b,
					function (p) {
						return _Utils_update(
							p,
							{
								eT: plantAt(a)
							});
					},
					A3(
						$author$project$Domain$WaterMap$update,
						a,
						function (p) {
							return _Utils_update(
								p,
								{
									eT: plantAt(b)
								});
						},
						patches));
			});
		var only = F2(
			function (xs, ys) {
				return A2(
					$elm$core$List$filter,
					function (c) {
						return !A2($elm$core$List$member, c, ys);
					},
					xs);
			});
		return $author$project$Domain$World$clearTraps(
			_Utils_update(
				w,
				{
					ae: cells,
					n: A3(
						$author$project$Domain$World$keepOut,
						w.k,
						cells,
						A3(
							$elm$core$List$foldl,
							swap,
							w.n,
							A3(
								$elm$core$List$map2,
								$elm$core$Tuple$pair,
								A2(only, w.ae, cells),
								A2(only, cells, w.ae))))
				}));
	});
var $author$project$Domain$World$trapsWorking = function (w) {
	return _Utils_eq(w.fh, $author$project$Domain$Water$Full);
};
var $author$project$Domain$Management$NoCharge = F2(
	function (a, b) {
		return {$: 4, a: a, b: b};
	});
var $author$project$Domain$Management$Charged = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$OncePerSeason = {$: 3};
var $author$project$Domain$Management$OnlyOnce = {$: 4};
var $author$project$Domain$Management$TrapSlots = {$: 2};
var $author$project$Domain$Management$Unlimited = {$: 0};
var $author$project$Domain$Management$usage = function (method) {
	switch (method.$) {
		case 0:
			switch (method.a) {
				case 0:
					var _v1 = method.a;
					return $author$project$Domain$Management$Unlimited;
				case 1:
					var _v2 = method.a;
					return $author$project$Domain$Management$Unlimited;
				default:
					var _v3 = method.a;
					return $author$project$Domain$Management$Charged(0);
			}
		case 2:
			return $author$project$Domain$Management$OnlyOnce;
		case 1:
			return $author$project$Domain$Management$TrapSlots;
		default:
			return $author$project$Domain$Management$OncePerSeason;
	}
};
var $author$project$Domain$Management$useCharge = F2(
	function (method, crew) {
		var _v0 = $author$project$Domain$Management$usage(method);
		if (_v0.$ === 1) {
			var charged = _v0.a;
			var c = A2($author$project$Domain$Management$chargeOf, charged, crew);
			return (c.aU > 0) ? $elm$core$Result$Ok(
				A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{aU: c.aU - 1}),
					crew)) : $elm$core$Result$Err(
				A2(
					$author$project$Domain$Management$NoCharge,
					method,
					((1 - c.b5) * $author$project$Domain$Management$chargeSpec(charged).dQ) / $author$project$Domain$Management$rechargeSpeed(crew)));
		} else {
			return $elm$core$Result$Ok(crew);
		}
	});
var $author$project$Domain$World$withCharge = F2(
	function (method, w) {
		return A2(
			$elm$core$Result$map,
			function (crew) {
				return _Utils_update(
					w,
					{ao: crew});
			},
			A2($author$project$Domain$Management$useCharge, method, w.ao));
	});
var $author$project$Domain$World$applyCommand = F2(
	function (cmd, w) {
		switch (cmd.$) {
			case 0:
				var i = cmd.a;
				var _v1 = (A2($author$project$Domain$World$knows, 4, w) && (_Utils_cmp(
					A2($author$project$Domain$World$burrowedAt, i, w),
					$author$project$Domain$World$digSign) > -1)) ? A2(
					$elm$core$Result$withDefault,
					_Utils_Tuple2(w, false),
					A2(
						$elm$core$Result$map,
						function (w_) {
							return _Utils_Tuple2(w_, true);
						},
						A2(
							$elm$core$Result$andThen,
							A3($author$project$Domain$World$catchAround, 3, 2, i),
							A2(
								$author$project$Domain$World$withCharge,
								$author$project$Domain$Management$Catch(2),
								w)))) : _Utils_Tuple2(w, false);
				var dug = _v1.a;
				var didDig = _v1.b;
				var _v2 = A4(
					$author$project$Domain$World$catchAround,
					$author$project$Domain$World$handMeans(
						$author$project$Domain$World$hand(w)),
					$author$project$Domain$Management$handTool(
						$author$project$Domain$World$hand(w)),
					i,
					dug);
				if (!_v2.$) {
					var w_ = _v2.a;
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w_, _List_Nil));
				} else {
					var r = _v2.a;
					return didDig ? $elm$core$Result$Ok(
						_Utils_Tuple2(dug, _List_Nil)) : $elm$core$Result$Err(r);
				}
			case 1:
				var s = cmd.a;
				return A2(
					$elm$core$Result$map,
					function (_v3) {
						if (s === 12) {
							return $author$project$Domain$World$fishingDerby(
								A2($author$project$Domain$World$learn, s, w));
						} else {
							return _Utils_Tuple2(
								A2($author$project$Domain$World$learn, s, w),
								A2(
									$author$project$Domain$World$when,
									($author$project$Domain$Skill$carp(s) > 0) && (!A2($elm$core$List$member, $author$project$Domain$Story$CarpReleased, w.ai)),
									$author$project$Domain$Story$CarpReleased));
						}
					},
					A2($author$project$Domain$World$learnable, s, w));
			case 2:
				var from = cmd.a;
				var to = cmd.b;
				return A2(
					$elm$core$Result$map,
					function (cells) {
						return _Utils_Tuple2(
							A2($author$project$Domain$World$relocate, cells, w),
							_List_Nil);
					},
					A2(
						$elm$core$Result$andThen,
						function (_v5) {
							return A3($author$project$Domain$World$movedFence, from, to, w);
						},
						$author$project$Domain$World$requireWaterFull(w)));
			case 3:
				var from = cmd.a;
				var to = cmd.b;
				var _v6 = A2($author$project$Domain$WaterDict$get, from, w.iR);
				if (_v6.$ === 1) {
					return $elm$core$Result$Err($author$project$Domain$Management$NoTrapHere);
				} else {
					var trap = _v6.a;
					return (!$author$project$Domain$World$trapsWorking(w)) ? $elm$core$Result$Err($author$project$Domain$Management$WaterBusy) : (_Utils_eq(from, to) ? $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil)) : (A2($author$project$Domain$WaterDict$member, to, w.iR) ? $elm$core$Result$Err($author$project$Domain$Management$TrapAlreadyThere) : (_Utils_eq(
						A2(
							$author$project$Domain$Pond$footing,
							$author$project$Domain$World$drawdownNow(w),
							$author$project$Domain$Pond$waterTile(to)),
						$author$project$Domain$Pond$Exposed) ? $elm$core$Result$Err($author$project$Domain$Management$NotSubmerged) : (A2($author$project$Domain$World$insideFence, to, w) ? $elm$core$Result$Err($author$project$Domain$Management$InsideFence) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{
									iR: A3(
										$author$project$Domain$WaterDict$insert,
										to,
										trap,
										A2($author$project$Domain$WaterDict$remove, from, w.iR))
								}),
							_List_Nil))))));
				}
			default:
				var yes = cmd.a;
				var _v7 = w.bp;
				if (!_v7.$) {
					var _v8 = _v7.a;
					return yes ? $author$project$Domain$World$startKaibori(
						_Utils_update(
							w,
							{bp: $elm$core$Maybe$Nothing})) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{bp: $elm$core$Maybe$Nothing}),
							_List_Nil));
				} else {
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil));
				}
		}
	});
var $author$project$Domain$World$narrateCommand = F2(
	function (w, stories) {
		return _Utils_Tuple2(
			_Utils_update(
				w,
				{
					ai: _Utils_ap(
						w.ai,
						A2(
							$elm$core$List$filter,
							function (s) {
								return _Utils_eq(s, $author$project$Domain$Story$CarpReleased) || _Utils_eq(s, $author$project$Domain$Story$CatchRules);
							},
							stories))
				}),
			stories);
	});
var $author$project$Domain$World$apply = F2(
	function (cmd, w) {
		return A2(
			$elm$core$Result$map,
			function (_v0) {
				var w_ = _v0.a;
				var stories = _v0.b;
				return A2($author$project$Domain$World$narrateCommand, w_, stories);
			},
			A2($author$project$Domain$World$applyCommand, cmd, w));
	});
var $author$project$Domain$Skill$icon = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fR;
	});
var $author$project$Main$learnedToast = F2(
	function (gained, skill) {
		switch (skill) {
			case 12:
				return '釣り大会で ' + ($elm$core$String$fromInt(gained) + ' 匹釣れました');
			case 16:
				return '浅場を囲い、中に水草の苗を植えました';
			case 17:
				return '池のそばに、水草を植えた容器を置きました';
			default:
				return ($author$project$Domain$Skill$carp(skill) > 0) ? ('コイを' + ($elm$core$String$fromInt(
					$author$project$Domain$Skill$carp(skill)) + '匹放しました')) : ('「' + ($author$project$Domain$Skill$label(skill) + '」を習得しました'));
		}
	});
var $author$project$Domain$Management$methodLabel = function (method) {
	switch (method.$) {
		case 0:
			switch (method.a) {
				case 0:
					var _v1 = method.a;
					return '手づかみ';
				case 1:
					var _v2 = method.a;
					return 'たも網';
				default:
					var _v3 = method.a;
					return '巣穴掘り';
			}
		case 2:
			return 'ザリガニ釣り大会';
		case 1:
			if (!method.a) {
				var _v4 = method.a;
				return 'かご罠';
			} else {
				var _v5 = method.a;
				return '2部屋の罠';
			}
		default:
			return '池干し(かいぼり)';
	}
};
var $author$project$Domain$Management$refusalText = function (r) {
	switch (r.$) {
		case 0:
			return 'もう習得しています';
		case 1:
			return '次の池で習得できます';
		case 2:
			var name = r.a;
			return '先に「' + (name + '」を習得しましょう');
		case 3:
			var missing = r.a;
			return 'スキルポイントがあと' + ($elm$core$String$fromInt(missing) + '足りません');
		case 11:
			return '囲いは、水深60cm未満の広い浅場にだけ置けます';
		case 12:
			return '囲いの中には罠を置けません';
		case 4:
			var method = r.a;
			var days = r.b;
			return $author$project$Domain$Management$methodLabel(method) + ('は準備中です（あと約' + ($elm$core$String$fromInt(
				A2(
					$elm$core$Basics$max,
					1,
					$elm$core$Basics$ceiling(days))) + '日）。協力者が増えると準備が速くなります'));
		case 5:
			var why = r.a;
			return why;
		case 6:
			return '池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう';
		case 7:
			return '水がない場所には罠を置けません';
		case 8:
			return 'ここは深すぎて届きません';
		case 9:
			return 'ここには罠がありません';
		default:
			return 'そこにはすでに罠があります';
	}
};
var $author$project$Main$sitingText = function (s) {
	return (s >= 1) ? '◎ よく入る（岸際）' : ((s >= 0.5) ? '○ まあまあ（沖の浅場）' : ((s >= 0.3) ? '△ 入りにくい（沖の中深）' : '× ほとんど入らない（沖の深場）'));
};
var $author$project$Main$sitingAt = F2(
	function (c, w) {
		var t = $author$project$Domain$Pond$waterTile(c);
		var _v0 = A2(
			$author$project$Domain$Pond$footing,
			$author$project$Domain$World$drawdownNow(w),
			t);
		if (!_v0.$) {
			var d = _v0.a;
			return $author$project$Main$sitingText(
				$author$project$Domain$Trap$siting(
					{fE: d, dV: t.dV}));
		} else {
			return '干上がっている';
		}
	});
var $author$project$Domain$World$wariness = F2(
	function (c, w) {
		return A2($author$project$Domain$Disturbance$catchability, c, w.a1);
	});
var $author$project$Main$command = F3(
	function (cmd, popupCell, model) {
		var _v0 = A2($author$project$Domain$World$apply, cmd, model.h);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var world = _v1.a;
			var stories = _v1.b;
			var missText = function (cell) {
				return (A2($author$project$Domain$World$wariness, cell, model.h) < 0.6) ? '警戒して隠れた…' : '逃げられた…';
			};
			var gained = $author$project$Domain$World$totalCaught(world) - $author$project$Domain$World$totalCaught(model.h);
			var popups = function () {
				var _v3 = _Utils_Tuple2(cmd, popupCell);
				if (!_v3.b.$) {
					var cell = _v3.b.a;
					return A2(
						$elm$core$List$cons,
						{
							J: 0,
							fx: $author$project$Domain$Pond$cellOf(cell),
							am: (gained >= 0.5) ? ('+' + ($elm$core$String$fromInt(
								$elm$core$Basics$round(gained)) + '匹')) : missText(cell)
						},
						model.aw);
				} else {
					var _v4 = _v3.b;
					return model.aw;
				}
			}();
			var toast = function () {
				_v2$4:
				while (true) {
					switch (cmd.$) {
						case 4:
							if (!cmd.a) {
								return $elm$core$Maybe$Just(
									{J: 0, am: '🚰 今年の池干しは見送りました'});
							} else {
								break _v2$4;
							}
						case 1:
							var skill = cmd.a;
							return $elm$core$Maybe$Just(
								{
									J: 0,
									am: $author$project$Domain$Skill$icon(skill) + (' ' + A2(
										$author$project$Main$learnedToast,
										$elm$core$Basics$round(gained),
										skill))
								});
						case 2:
							return $elm$core$Maybe$Just(
								{J: 0, am: '囲いを動かしました'});
						case 3:
							var c = cmd.b;
							return $elm$core$Maybe$Just(
								{
									J: 0,
									am: '罠を動かしました：' + A2($author$project$Main$sitingAt, c, model.h)
								});
						default:
							break _v2$4;
					}
				}
				return model.Y;
			}();
			return A2(
				$author$project$Main$receive,
				stories,
				_Utils_update(
					model,
					{aw: popups, Y: toast, h: world}));
		} else {
			var refusal = _v0.a;
			return _Utils_update(
				model,
				{
					Y: $elm$core$Maybe$Just(
						{
							J: 0,
							am: $author$project$Domain$Management$refusalText(refusal)
						})
				});
		}
	});
var $author$project$Main$click = F2(
	function (cell, model) {
		var _v0 = $author$project$Domain$Pond$water(cell);
		if (_v0.$ === 1) {
			return _Utils_Tuple2(
				_Utils_update(
					model,
					{
						Y: $elm$core$Maybe$Just(
							{J: 0, am: '池の中を選んでください'})
					}),
				$elm$core$Platform$Cmd$none);
		} else {
			var c = _v0.a;
			return A2($author$project$Domain$World$insideFence, c, model.h) ? _Utils_Tuple2(
				_Utils_update(
					model,
					{
						Y: $elm$core$Maybe$Just(
							{J: 0, am: '水草の囲いです。ドラッグで動かせます'})
					}),
				$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
				A3(
					$author$project$Main$command,
					$author$project$Domain$Command$Gather(c),
					$elm$core$Maybe$Just(c),
					model),
				$elm$core$Platform$Cmd$none);
		}
	});
var $author$project$Main$enter = F4(
	function (greeting, kit, site, model) {
		var same = _Utils_eq(model.ah.k, site);
		var ready = same && (!_Utils_eq(model.aN, $author$project$Main$Preparing));
		var flags = model.bN;
		var next = _Utils_update(
			flags,
			{gN: flags.gN + 1});
		var _v0 = A3(
			$author$project$Main$titled,
			same ? model.ah : $author$project$View$PondScene$prepare(site),
			kit,
			next);
		var fresh = _v0.a;
		var load = _v0.b;
		return _Utils_Tuple2(
			A2(
				$author$project$Main$receive,
				_List_fromArray(
					[greeting]),
				_Utils_update(
					fresh,
					{
						aN: ready ? model.aN : fresh.aN,
						aS: 1
					})),
			ready ? $elm$core$Platform$Cmd$none : load);
	});
var $elm$browser$Browser$Dom$getElement = _Browser_getElement;
var $author$project$Domain$World$kit = function (w) {
	return {
		eU: $author$project$Domain$World$pointsEarned(w),
		e4: w.a4
	};
};
var $author$project$View$Scene$Ground$levelAt = function (drawdown) {
	return (drawdown < 0.1) ? ((-2.05) * drawdown) : ($author$project$View$Scene$Ground$bedAt(drawdown) + 0.05);
};
var $author$project$View$PondScene$nearest = A2(
	$elm$core$List$foldl,
	F2(
		function (_v0, best) {
			var d = _v0.a;
			var a = _v0.b;
			if (!best.$) {
				var _v2 = best.a;
				var b = _v2.a;
				return (_Utils_cmp(d, b) < 0) ? $elm$core$Maybe$Just(
					_Utils_Tuple2(d, a)) : best;
			} else {
				return $elm$core$Maybe$Just(
					_Utils_Tuple2(d, a));
			}
		}),
	$elm$core$Maybe$Nothing);
var $author$project$View$PondScene$cellAtPoint = F4(
	function (st, world, rect, _v0) {
		var px = _v0.a;
		var py = _v0.b;
		var scale = rect.aZ / st.aZ;
		var level = $author$project$View$Scene$Ground$levelAt(
			$author$project$Domain$World$drawdownNow(world));
		var _v1 = _Utils_Tuple2((px - rect.cm) / scale, (py - rect.cn) / scale);
		var sx = _v1.a;
		var sy = _v1.b;
		var distance = function (t) {
			var _v3 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v3.a;
			var y = _v3.b;
			var _v4 = A4(
				$author$project$View$PondScene$project,
				st,
				x,
				y,
				A2(
					$elm$core$Basics$max,
					level,
					A3($author$project$View$Scene$Ground$height, world.k, x, y)));
			var cx = _v4.a;
			var cy = _v4.b;
			return A2($elm$core$Basics$pow, sx - cx, 2) + A2($elm$core$Basics$pow, (sy - cy) * 1.45, 2);
		};
		return A2(
			$elm$core$Maybe$andThen,
			function (_v2) {
				var d = _v2.a;
				var cell = _v2.b;
				return (_Utils_cmp(
					d,
					A2($elm$core$Basics$pow, 24 * st.fn, 2)) < 0) ? $elm$core$Maybe$Just(cell) : $elm$core$Maybe$Nothing;
			},
			$author$project$View$PondScene$nearest(
				A2(
					$elm$core$List$map,
					function (t) {
						return _Utils_Tuple2(
							distance(t),
							t.fx);
					},
					$author$project$Domain$Pond$allTiles(world.k))));
	});
var $author$project$Main$touchedCell = F2(
	function (model, point) {
		return A2(
			$elm$core$Maybe$andThen,
			function (rect) {
				return A4($author$project$View$PondScene$cellAtPoint, model.cd, model.h, rect, point);
			},
			model.cO);
	});
var $author$project$Domain$World$untouched = function (w) {
	return (!$author$project$Domain$Calendar$daysElapsed(w.hq)) && ($author$project$Domain$World$totalCaught(w) <= 0);
};
var $author$project$Main$update = F2(
	function (msg, model) {
		update:
		while (true) {
			switch (msg.$) {
				case 0:
					var site = msg.a;
					return (_Utils_eq(model.ah.k, site) && $author$project$Domain$World$untouched(model.h)) ? _Utils_Tuple2(
						A2(
							$author$project$Main$receive,
							_List_fromArray(
								[
									$author$project$Domain$Story$Welcome(site)
								]),
							_Utils_update(
								model,
								{aS: 1})),
						$elm$core$Platform$Cmd$none) : A4(
						$author$project$Main$enter,
						$author$project$Domain$Story$Welcome(site),
						$author$project$Domain$Skill$starter(site),
						site,
						model);
				case 19:
					var width = msg.a;
					var height = msg.b;
					var flags = model.bN;
					var resized = _Utils_update(
						flags,
						{bn: height, aZ: width});
					var _v1 = A2($author$project$Main$arrange, model.ah.k, resized);
					var layout = _v1.a;
					var stage = _v1.b;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing, bN: resized, dt: layout, cd: stage}),
						$elm$core$Platform$Cmd$none);
				case 17:
					return ((!$elm$core$List$isEmpty(model.S)) || (!_Utils_eq(model.h.bp, $elm$core$Maybe$Nothing))) ? _Utils_Tuple2(model, $elm$core$Platform$Cmd$none) : ((!_Utils_eq(model.aP, $author$project$Main$NoPanel)) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{aP: $author$project$Main$NoPanel}),
						$elm$core$Platform$Cmd$none) : ((!_Utils_eq(model.o, $elm$core$Maybe$Nothing)) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
						_Utils_update(
							model,
							{
								aP: $author$project$Main$Menu(
									$author$project$Main$ReportTab(0))
							}),
						$elm$core$Platform$Cmd$none)));
				case 16:
					var panel = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing, aP: panel}),
						$elm$core$Platform$Cmd$none);
				case 18:
					var skill = msg.a;
					return _Utils_Tuple2(
						A3(
							$author$project$Main$command,
							$author$project$Domain$Command$Learn(skill),
							$elm$core$Maybe$Nothing,
							model),
						$elm$core$Platform$Cmd$none);
				case 2:
					var dt = msg.a;
					return _Utils_Tuple2(
						A2(
							$author$project$Main$advance,
							dt,
							A2(
								$author$project$Main$age,
								dt,
								_Utils_update(
									model,
									{
										cR: model.cR + (A2($elm$core$Basics$min, 100, dt) / 1000)
									}))),
						$elm$core$Platform$Cmd$none);
				case 1:
					var site = msg.a;
					var result = msg.b;
					return _Utils_eq(site, model.ah.k) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{
								aN: function () {
									if (!result.$) {
										var looks = result.a;
										return $author$project$Main$Ready(looks);
									} else {
										return $author$project$Main$Unavailable;
									}
								}()
							}),
						$elm$core$Platform$Cmd$none) : _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				case 4:
					var cell = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{aL: cell}),
						$elm$core$Platform$Cmd$none);
				case 3:
					var cell = msg.a;
					return A2($author$project$Main$click, cell, model);
				case 5:
					var cell = msg.a;
					var _v3 = _Utils_Tuple2(
						model.o,
						$author$project$Domain$Pond$water(cell));
					if ((_v3.a.$ === 1) && (!_v3.b.$)) {
						var _v4 = _v3.a;
						var c = _v3.b.a;
						return A2($author$project$Domain$WaterDict$member, c, model.h.iR) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{
									o: $elm$core$Maybe$Just(
										$author$project$View$PondScene$CarryTrap(c)),
									aL: $elm$core$Maybe$Just(cell)
								}),
							$elm$core$Platform$Cmd$none) : (A2($author$project$Domain$World$insideFence, c, model.h) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{
									o: $elm$core$Maybe$Just(
										$author$project$View$PondScene$CarryFence(c)),
									aL: $elm$core$Maybe$Just(cell)
								}),
							$elm$core$Platform$Cmd$none) : _Utils_Tuple2(model, $elm$core$Platform$Cmd$none));
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 6:
					var cell = msg.a;
					var released = _Utils_update(
						model,
						{o: $elm$core$Maybe$Nothing});
					var _v5 = _Utils_Tuple2(
						model.o,
						$author$project$Domain$Pond$water(cell));
					if (!_v5.a.$) {
						if (!_v5.a.a.$) {
							if (!_v5.b.$) {
								var from = _v5.a.a.a;
								var to = _v5.b.a;
								return _Utils_eq(from, to) ? _Utils_Tuple2(released, $elm$core$Platform$Cmd$none) : _Utils_Tuple2(
									A3(
										$author$project$Main$command,
										A2($author$project$Domain$Command$MoveTrap, from, to),
										$elm$core$Maybe$Nothing,
										released),
									$elm$core$Platform$Cmd$none);
							} else {
								var _v6 = _v5.b;
								return _Utils_Tuple2(
									_Utils_update(
										released,
										{
											Y: $elm$core$Maybe$Just(
												{
													J: 0,
													am: $author$project$Domain$Management$refusalText($author$project$Domain$Management$NotSubmerged)
												})
										}),
									$elm$core$Platform$Cmd$none);
							}
						} else {
							if (!_v5.b.$) {
								var from = _v5.a.a.a;
								var to = _v5.b.a;
								return _Utils_eq(from, to) ? _Utils_Tuple2(released, $elm$core$Platform$Cmd$none) : _Utils_Tuple2(
									A3(
										$author$project$Main$command,
										A2($author$project$Domain$Command$MoveFence, from, to),
										$elm$core$Maybe$Nothing,
										released),
									$elm$core$Platform$Cmd$none);
							} else {
								var _v7 = _v5.b;
								return _Utils_Tuple2(
									_Utils_update(
										released,
										{
											Y: $elm$core$Maybe$Just(
												{
													J: 0,
													am: $author$project$Domain$Management$refusalText($author$project$Domain$Management$NotShallow)
												})
										}),
									$elm$core$Platform$Cmd$none);
							}
						}
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 7:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 8:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 9:
					var cell = msg.a;
					var _v8 = A2(
						$author$project$Main$update,
						$author$project$Main$PressCell(cell),
						model);
					var m = _v8.a;
					return _Utils_Tuple2(
						_Utils_update(
							m,
							{
								aL: $elm$core$Maybe$Just(cell)
							}),
						A2(
							$elm$core$Task$attempt,
							$author$project$Main$GotPondRect,
							$elm$browser$Browser$Dom$getElement('pond-svg')));
				case 10:
					var result = msg.a;
					if (!result.$) {
						var el = result.a;
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									cO: $elm$core$Maybe$Just(
										{aZ: el.ei.aZ, cm: el.ei.cm, cn: el.ei.cn})
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 11:
					var px = msg.a;
					var py = msg.b;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								aL: A2(
									$author$project$Main$touchedCell,
									model,
									_Utils_Tuple2(px, py))
							}),
						$elm$core$Platform$Cmd$none);
				case 12:
					var px = msg.a;
					var py = msg.b;
					var lifted = function () {
						var _v12 = model.o;
						if (!_v12.$) {
							if (!_v12.a.$) {
								var from = _v12.a.a;
								return $elm$core$Maybe$Just(from);
							} else {
								var from = _v12.a.a;
								return $elm$core$Maybe$Just(from);
							}
						} else {
							return $elm$core$Maybe$Nothing;
						}
					}();
					var _v10 = _Utils_Tuple2(
						lifted,
						A2(
							$author$project$Main$touchedCell,
							model,
							_Utils_Tuple2(px, py)));
					if (!_v10.a.$) {
						if (!_v10.b.$) {
							var from = _v10.a.a;
							var cell = _v10.b.a;
							if (_Utils_eq(
								$author$project$Domain$Pond$cellOf(from),
								cell)) {
								var $temp$msg = $author$project$Main$ClickCell(cell),
									$temp$model = _Utils_update(
									model,
									{o: $elm$core$Maybe$Nothing});
								msg = $temp$msg;
								model = $temp$model;
								continue update;
							} else {
								var $temp$msg = $author$project$Main$DropOnCell(cell),
									$temp$model = model;
								msg = $temp$msg;
								model = $temp$model;
								continue update;
							}
						} else {
							var from = _v10.a.a;
							var _v11 = _v10.b;
							if (_Utils_eq(model.cO, $elm$core$Maybe$Nothing)) {
								var $temp$msg = $author$project$Main$ClickCell(
									$author$project$Domain$Pond$cellOf(from)),
									$temp$model = _Utils_update(
									model,
									{o: $elm$core$Maybe$Nothing});
								msg = $temp$msg;
								model = $temp$model;
								continue update;
							} else {
								var $temp$msg = $author$project$Main$DropOutside,
									$temp$model = model;
								msg = $temp$msg;
								model = $temp$model;
								continue update;
							}
						}
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{o: $elm$core$Maybe$Nothing}),
							$elm$core$Platform$Cmd$none);
					}
				case 13:
					var cmd = msg.a;
					return _Utils_Tuple2(
						A3($author$project$Main$command, cmd, $elm$core$Maybe$Nothing, model),
						$elm$core$Platform$Cmd$none);
				case 15:
					var story = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								S: _Utils_ap(
									model.S,
									_List_fromArray(
										[story]))
							}),
						$elm$core$Platform$Cmd$none);
				case 14:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								bg: 0,
								S: A2($elm$core$List$drop, 1, model.S)
							}),
						$elm$core$Platform$Cmd$none);
				case 20:
					return A4(
						$author$project$Main$enter,
						$author$project$Domain$Story$Welcome(model.ah.k),
						$author$project$Domain$Skill$starter(model.ah.k),
						model.ah.k,
						model);
				case 21:
					var site = msg.a;
					return A4(
						$author$project$Main$enter,
						$author$project$Domain$Story$MovedOn(
							{
								hA: $author$project$Domain$World$eradicated(model.h)
							}),
						$author$project$Domain$World$kit(model.h),
						site,
						model);
				default:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{o: $elm$core$Maybe$Nothing, S: _List_Nil, aP: $author$project$Main$NoPanel, aS: 0}),
						$elm$core$Platform$Cmd$none);
			}
		}
	});
var $author$project$Main$approx = A2($elm$core$Basics$composeR, $author$project$Domain$Report$approximate, $elm$core$String$fromInt);
var $elm$json$Json$Encode$string = _Json_wrap;
var $elm$html$Html$Attributes$stringProperty = F2(
	function (key, string) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$string(string));
	});
var $elm$html$Html$Attributes$class = $elm$html$Html$Attributes$stringProperty('className');
var $elm$html$Html$div = _VirtualDom_node('div');
var $author$project$Main$int = function (x) {
	return $elm$core$String$fromInt(
		$elm$core$Basics$round(x));
};
var $elm$html$Html$span = _VirtualDom_node('span');
var $elm$virtual_dom$VirtualDom$text = _VirtualDom_text;
var $elm$html$Html$text = $elm$virtual_dom$VirtualDom$text;
var $elm$html$Html$Attributes$title = $elm$html$Html$Attributes$stringProperty('title');
var $author$project$Domain$World$weeklyCatches = function (w) {
	return A3(
		$elm$core$List$map2,
		F2(
			function (newer, older) {
				return A2($author$project$Domain$Catches$since, older.da, newer.da);
			}),
		w.a3,
		A2($elm$core$List$drop, 1, w.a3));
};
var $author$project$Main$caughtCount = function (w) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('pill crayfish-count'),
				$elm$html$Html$Attributes$title('これまでに駆除したアメリカザリガニの数。手段や大きさの内訳は「メニュー」で見られます')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$span,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('🦞 駆除'),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('caught-word')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('したザリガニ')
							])),
						$elm$html$Html$text(' '),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('num')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Main$int(
									$author$project$Domain$World$totalCaught(w)))
							])),
						$elm$html$Html$text('匹')
					])),
				function () {
				if ($author$project$Domain$World$eradicated(w)) {
					return A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('pill-note')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('🎉 根絶')
							]));
				} else {
					var _v0 = _Utils_Tuple2(
						$author$project$Domain$World$estimate(w),
						$author$project$Domain$World$weeklyCatches(w));
					if (!_v0.a.$) {
						var remaining = _v0.a.a;
						return A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('pill-note')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									'残り約' + ($author$project$Main$approx(
										$author$project$Domain$Crayfish$total(remaining)) + '匹'))
								]));
					} else {
						if (_v0.b.b) {
							var _v1 = _v0.a;
							var _v2 = _v0.b;
							var lastWeek = _v2.a;
							return A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('pill-note')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										'先週 ' + ($author$project$Main$int(
											$author$project$Domain$Catches$total(lastWeek)) + '匹'))
									]));
						} else {
							return $elm$html$Html$text('');
						}
					}
				}
			}()
			]));
};
var $author$project$Domain$Water$label = function (regime) {
	switch (regime.$) {
		case 0:
			return '満水';
		case 1:
			var d = regime.a;
			return '水抜き中 (' + ($elm$core$String$fromInt(d) + ('/' + ($elm$core$String$fromInt($author$project$Domain$Water$drainDays) + '日)')));
		case 2:
			var d = regime.a;
			return '池干し中 (' + ($elm$core$String$fromInt(d) + ('/' + ($elm$core$String$fromInt($author$project$Domain$Water$dryDays) + '日)')));
		default:
			var d = regime.a;
			return '注水中 (' + ($elm$core$String$fromInt(d) + ('/' + ($elm$core$String$fromInt($author$project$Domain$Water$refillDays) + '日)')));
	}
};
var $author$project$Domain$Calendar$seasonLabel = function (s) {
	switch (s) {
		case 0:
			return '春';
		case 1:
			return '夏';
		case 2:
			return '秋';
		default:
			return '冬';
	}
};
var $author$project$Main$dateView = function (w) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('pill date')
			]),
		_List_fromArray(
			[
				$elm$html$Html$text(
				'📅 ' + ($author$project$Domain$Calendar$format(w.hq) + ('（' + ($author$project$Domain$Calendar$seasonLabel(
					$author$project$Domain$Calendar$season(w.hq)) + '）')))),
				$author$project$Domain$Water$isLowered(w.fh) ? A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pill-note')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🚰 ' + $author$project$Domain$Water$label(w.fh))
					])) : $elm$html$Html$text('')
			]));
};
var $author$project$Main$ChooseAgain = {$: 22};
var $author$project$Main$CloseDialog = {$: 14};
var $author$project$Main$MoveOn = function (a) {
	return {$: 21, a: a};
};
var $author$project$Main$Restart = {$: 20};
var $author$project$Domain$Catches$decimal = function (x) {
	var k = (x < 1) ? 100 : 10;
	return $elm$core$String$fromFloat(
		$elm$core$Basics$round(x * k) / k);
};
var $author$project$Domain$Catches$effortLabel = function (means) {
	switch (means) {
		case 0:
			return $elm$core$Maybe$Just('1回');
		case 1:
			return $elm$core$Maybe$Just('1回');
		case 2:
			return $elm$core$Maybe$Just('1回');
		case 3:
			return $elm$core$Maybe$Just('1回');
		case 4:
			return $elm$core$Maybe$Just('1個1日');
		case 5:
			return $elm$core$Maybe$Nothing;
		default:
			return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$Catches$label = function (means) {
	switch (means) {
		case 0:
			return '手づかみ';
		case 1:
			return 'たも網';
		case 2:
			return '駆除の会';
		case 3:
			return '巣穴掘り';
		case 4:
			return '罠';
		case 5:
			return '釣り大会';
		default:
			return '池干し';
	}
};
var $author$project$Domain$Catches$perEffort = F2(
	function (means, c) {
		var e = A2($author$project$Domain$Catches$entry, means, c);
		return (_Utils_eq(
			$author$project$Domain$Catches$effortLabel(means),
			$elm$core$Maybe$Nothing) || (e.ap <= 0)) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
			$author$project$Domain$Crayfish$total(e.aJ) / e.ap);
	});
var $author$project$Domain$Report$changes = function (r) {
	var sinceLastYear = function (before) {
		var steady = function (means) {
			return (A2($author$project$Domain$Catches$effort, means, before) >= 20) && (A2($author$project$Domain$Catches$effort, means, r.da) >= 20);
		};
		var rates = A2(
			$elm$core$List$filterMap,
			function (means) {
				return A4(
					$elm$core$Maybe$map3,
					F3(
						function (unit, a, b) {
							return {
								d9: a,
								gr: $author$project$Domain$Catches$label(means) + (unit + 'あたり'),
								eI: b
							};
						}),
					$author$project$Domain$Catches$effortLabel(means),
					A2($author$project$Domain$Catches$perEffort, means, before),
					A2($author$project$Domain$Catches$perEffort, means, r.da));
			},
			A2(
				$elm$core$List$filter,
				steady,
				_List_fromArray(
					[0, 1, 2, 4])));
		var rateText = function (x) {
			return x.gr + ($author$project$Domain$Catches$decimal(x.d9) + ('匹 → ' + ($author$project$Domain$Catches$decimal(x.eI) + '匹')));
		};
		return A2(
			$elm$core$List$filterMap,
			$elm$core$Basics$identity,
			_List_fromArray(
				[
					$elm$core$Maybe$Just(
					'前の年の' + ($author$project$Domain$Calendar$seasonLabel(r.dS) + ('は' + ($elm$core$String$fromInt(
						$elm$core$Basics$round(
							$author$project$Domain$Catches$total(before))) + ('匹、今年は' + ($elm$core$String$fromInt(
						$elm$core$Basics$round(
							$author$project$Domain$Catches$total(r.da))) + '匹を駆除しました。')))))),
					$elm$core$List$isEmpty(rates) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
					'同じ手間で捕れた数：' + (A2(
						$elm$core$String$join,
						'、',
						A2($elm$core$List$map, rateText, rates)) + ('。' + (A2(
						$elm$core$List$all,
						function (x) {
							return _Utils_cmp(x.eI, 0.7 * x.d9) < 1;
						},
						rates) ? 'どれも減っていて、池のザリガニが減ってきた手がかりです。' : ''))))
				]));
	};
	var plants = (_Utils_cmp(r.fH.gz, r.gV.gz + 3) > -1) ? _List_fromArray(
		['水草が増えました。水草はトンボのヤゴやメダカのすみかになります。']) : _List_Nil;
	return _Utils_ap(
		A2(
			$elm$core$Maybe$withDefault,
			_List_Nil,
			A2($elm$core$Maybe$map, sinceLastYear, r.he)),
		plants);
};
var $author$project$Domain$Natives$note = function (n) {
	switch (n) {
		case 0:
			return '水草に卵を産みつける。ザリガニに卵や稚魚を食べられ、水草が消えると産卵できない。';
		case 1:
			return '一度にたくさんの卵を産み、条件がよければ一気に増える。成魚は大きくザリガニに食べられないが、卵や稚魚は食べられる。春の産卵には水草が必要。';
		case 2:
			return '泥の中に潜る底生魚。底を歩き回るザリガニと生活場所が重なる。';
		case 3:
			return '絶滅が心配される水生昆虫。幼虫も成虫もザリガニに食べられやすく、産卵には水草の茎が必要。周辺の池から飛んで戻ってくることがある。';
		case 4:
			return '水草につかまって獲物を待つ水生カメムシ。水草が消えると暮らせない。';
		case 5:
			return 'ヤゴは底を歩くものほどザリガニに食べられやすい。駆除後に真っ先に回復する指標生物。';
		default:
			return 'ザリガニにもコイにも食べられる。';
	}
};
var $author$project$Domain$Pond$cellArea = 6.25;
var $author$project$Domain$Pond$squareMeters = function (site) {
	return $author$project$Domain$Pond$waterTileCount(site) * $author$project$Domain$Pond$cellArea;
};
var $author$project$Domain$Story$body = function (story) {
	switch (story.$) {
		case 1:
			var eradicated = story.a.hA;
			return (eradicated ? '棚田の小さな池では、最後の1匹まで捕りきりました。その話を聞いて、谷あいのため池から相談が来ました。' : '棚田の小さな池では、根絶を確かめるところまでは届きませんでした。そこで学んだことを持って、谷あいのため池へ向かいます。') + '\n\nここでもアメリカザリガニが増えすぎて、水草が食べ尽くされ、在来の生きものが姿を消しつつあります。広さは小さな池の7倍以上、深さは倍以上。最後の1匹まで追うのは、ずっとむずかしくなります。\n\n根絶できなくても、できることがあります。目標は、ザリガニを低密度に抑えて、水草と在来の生きものを取り戻すことです（根絶でも達成です）。\n\n小さな池で磨いた技と、残ったポイントはそのまま使えます。ここからは、罠を増やす、仲間を集める、水辺を手入れする、も選べます。捕れる数が多いので、1ポイントに要る数も増えます。';
		case 0:
			if (!story.a) {
				var _v1 = story.a;
				return 'このため池では、特定外来生物アメリカザリガニが増えすぎて、水草が食べ尽くされ、メダカやゲンゴロウなどの在来の生きものが姿を消しつつあります。\n\n最初は「手づかみ」しかできませんが、スキルポイントを' + ($elm$core$String$fromInt(
					$author$project$Domain$Skill$starter(0).eU) + '持って始めます。浅瀬をクリックしてザリガニを捕まえましょう。捕まえた数が「スキルポイント」になります。スキルのツリーで、技・罠・仲間・水辺の回復のうち、できることを選んで増やしましょう。\n\nポイントが集まるのは、ザリガニを捕ったときだけです。\n\n目標は、ザリガニを根絶するか、低密度に抑えて水草と在来生物を回復させることです。');
			} else {
				var _v2 = story.a;
				return '棚田に水を送る、約' + ($elm$core$String$fromInt(
					10 * $elm$core$Basics$round(
						$author$project$Domain$Pond$squareMeters(1) / 10)) + ('m²の小さな池です。ここでもアメリカザリガニが増え、水草がすっかりなくなりました。\n\nこの池の目標は根絶です。最後の1匹まで捕りきりましょう。捕まえた数が「スキルポイント」になります。まずは自分の腕を磨く池です。ここで習得したスキルは、次の池でも使えます。\n\nいなくなったことは、目では分かりません。1匹も捕れない日が' + ($elm$core$String$fromInt($author$project$Domain$Progress$quietDays) + '日続いたら、みんなで一斉に調べます。\n\n環境省の手引きによると、根絶に至った例はほとんどありません。その数少ない例の1つは、約230m²のため池です。罠を置き続けて見回り、翌年の春から夏には見つからなくなりました。')));
			}
		case 2:
			return 'ザリガニを捕まえた数が、スキルポイントになりました。「スキル」のツリーを開き、どこから伸ばすかを選びましょう。\n\nすべてを習得するのは大変なので、いま池に要るものから選びましょう。';
		case 3:
			return '水温が10℃を下回ると、アメリカザリガニは活動が鈍り、岸の巣穴や泥の中でじっと冬を越します。この季節は罠にも入らず、釣りでも釣れません。\n\n逆に言えば、ザリガニが動かない冬は池干し（かいぼり）のチャンス。ただし巣穴に潜った個体は残ってしまいます。';
		case 4:
			return '水温が上がるとザリガニは巣穴から出て、活発にエサを探し始めます。夜間、水際の浅い場所で特によく活動します。\n\n罠は浅場や岸辺、特に堤の近くに置くと効果的です。';
		case 5:
			return '夏の終わりから秋はアメリカザリガニの主な繁殖期です。交尾を終えたメスは巣穴にこもり、100〜400個ほど（大きなメスでは500個を超えることも）の卵をお腹に抱えて守ります。\n\n卵を抱えたメスは巣穴にこもりがちで、罠にはなかなか入りません。産卵が始まる夏までにどれだけ成体を減らせたかが、来年の数を左右します。';
		case 6:
			return '孵化した稚ザリは、しばらく母親のお腹につかまって過ごした後、独り立ちします。ひと腹で300匹ほどの稚ザリが一度に出てきます。\n\nこれが「繁殖能力が高い」と言われる理由です。';
		case 7:
			return '見つけきれなかったメスが巣穴の中で卵を抱えていて、稚ザリがいっせいに出てきました。ひと腹は200〜400匹ほどです。\n\n残りがわずか数匹でも、オスとメスが出会って交尾・産卵すれば、ひと腹で数百匹に戻ってしまいます。低密度になってからも捕獲を続けることが大切です。稚ザリは罠に入りにくいので、たも網で巣穴のまわりの浅場を探しましょう。';
		case 8:
			return '大きなザリガニは、小さな稚ザリを食べてしまいます（共食い）。そのため、罠や釣りで大きな個体ばかりを捕ると、共食いが減って稚ザリが生き残りやすくなる「補償作用」が起こることがあります。\n\n稚ザリも捕れる「たも網」や、細目のトラップを組み合わせることが大切です。';
		case 9:
			return '池のザリガニは、始めのころよりずっと少なくなりました。\n\n数が少なくなると、メスが交尾相手に出会えない「アリー効果」が働き、繁殖が追いつかなくなります。ここで手を緩めず駆除を続けることが根絶への近道です。\n\nただし、餌で誘う罠に入るのは、おもに大きな個体です。英国の川でザリガニ（シグナルザリガニ）を調べた研究では、ふつうの罠に入る大きさの個体は全体の2.3%しかおらず、繁殖できるのに罠にはほとんど入らない大きさの個体もいました。罠で数を減らすことはできても、罠だけで根絶するのはむずかしいのです。このゲームでも、成熟したばかりの小さな成体は罠にほとんど入らず、罠で大きな成体を減らすほど、残るのは小さなMサイズになります。ここからは、たも網で浅場を探したり、シャベルで巣穴を掘ったり、池干しをしたりと、ほかの方法も組み合わせましょう。水草や在来生物の回復にも注目しましょう。';
		case 10:
			return '池の水を抜き始めました。水位が下がると、浅場が干上がり、ザリガニや魚は残った水たまりに集まります。\n\nザリガニの一部は乾燥を避けて巣穴に逃げ込みます。水がなくても湿った巣穴の中で生き延びられるのが、アメリカザリガニの手強いところです。';
		case 11:
			var r = story.a;
			return '地域のみんなで一斉に捕獲し、ザリガニを' + ($elm$core$String$fromInt(r.da) + ('匹捕まえました。' + (((r.gW > 0) ? ('水を抜く間に、干上がった浅場に取り残されて死んだザリガニ（多くは稚ザリ）も約' + ($elm$core$String$fromInt(r.gW) + '匹いました（捕獲には数えません）。')) : '') + (((r.ed > 0) ? ('コイ' + ($elm$core$String$fromInt(r.ed) + '匹も回収しました。')) : '') + (((r.iR > 0) ? ('\n\n置いてあった罠' + ($elm$core$String$fromInt(r.iR) + '個は、協力者が引き上げています。池が満水に戻ったら、元の場所に置き直します。')) : '') + ((r.fO ? '\n\nしかし、巣穴や泥の中にはまだ潜んでいます。何匹残っているかは、水を抜いても分かりません。' : '\n\n') + '池干しの間に、干上がった池底や水たまりを網で探しましょう。在来の魚は一時的に保護して、注水後に池へ戻します。'))))));
		case 12:
			return '池底を干して日光に当てると、泥の中で眠っていた水草のタネ（埋土種子）が目を覚まします。かいぼりには水草を復活させる効果もあるのです。';
		case 14:
			return 'アメリカザリガニは、2023年6月1日から「条件付特定外来生物」になりました。捕まえること、家で飼うこと、知り合いに無料でゆずることは、これまでどおり許可なしでできます。しかし、野外に放すこと、売ったり買ったりすること、たくさんの人に配ることは、法律で禁止されています。\n\n釣ったその場で放す「キャッチアンドリリース」は規制の対象ではありませんが、駆除のための釣り大会では持ち帰ります。持ち帰ったザリガニは、最後まで責任をもって飼うか、駆除の取り組みに渡しましょう。別の池や川に放すと、そこでも水草や生きものが食べ尽くされてしまいます。';
		case 13:
			return 'コイはザリガニの稚ザリを食べるので、ザリガニを減らす効果があります。しかしコイ自身も「国内外来種」で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせます。\n\n本当にコイに頼ってよいか、在来生物の変化を見ながら考えてみましょう。';
		case 16:
			return 'ザリガニの多い池は、水が茶色く濁りがちです。ザリガニが底の泥をかき回して巻き上げ、泥を押さえていた水草も食べたり切ったりしてしまうからです。\n\n濁ると水底に光が届かず、水草はますます育ちにくくなります。「水草がない → 濁る → 水草が育たない」という悪循環です。ザリガニを減らしても、水草が戻り始めるまでは、なかなか澄みません。\n\n池の水の色の変化に注目しましょう。';
		case 17:
			return 'ザリガニが活発な暖かい季節なのに、透明度が80cmを超え、池の底が見えるようになってきました。（冬はザリガニが巣穴にこもるので一時的に澄みますが、それとは違います）水草が泥を押さえ、栄養を取り込むので、水はさらに澄み、水草はますます育ちやすくなります。悪循環が「良い循環」に変わったのです。\n\nかいぼりで池底を干すと泥が締まり、その後しばらくは濁りにくくなります。';
		case 15:
			return 'ザリガニの食害が減り、水草が池に戻ってきました。水草はメダカの産卵場所、ゲンゴロウやミズカマキリの足場、稚魚の隠れ家になります。\n\n池の変化を見た地域の人たちが、活動に加わってくれました。';
		case 18:
			return 'ザリガニを減らしたため池では、真っ先にトンボのヤゴが増えることが知られています。トンボは飛んでやってきて卵を産むので、捕食者がいなくなると素早く回復するのです。';
		case 19:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + ('が周辺の池から飛んできました。' + $author$project$Domain$Natives$note(n));
		case 20:
			var n = story.a;
			var _v3 = $author$project$Domain$Natives$mobility(n);
			if (!_v3) {
				return $author$project$Domain$Natives$label(n) + 'がこの池から姿を消しました。魚は自力で他の池から移ってくることができないため、一度いなくなると戻りません。';
			} else {
				return $author$project$Domain$Natives$label(n) + 'がこの池から姿を消しました。環境が良くなれば、周辺から戻ってくるかもしれません。';
			}
		case 21:
			var r = story.a;
			return '釣り大会で' + ($elm$core$String$fromInt(r.da) + ('匹釣れました。楽しかった参加者が仲間になり、協力者が' + ($elm$core$String$fromInt(r.h1) + '人増えました。')));
		case 22:
			return '池の中のアメリカザリガニがいなくなりました！\n\n実際の駆除では、捕獲がゼロの状態が何年も続くことを確認して初めて「根絶」と判断します。また、近くの水路や池からの再侵入を防ぐことも大切です。';
		case 23:
			return '1匹も捕れない日が' + ($elm$core$String$fromInt($author$project$Domain$Progress$quietDays) + '日続いたので、みんなで池じゅうを一斉に調べました。すると、まだザリガニが残っていました。\n\n捕れなくなっても、いなくなったとは限りません。巣穴にこもった個体や小さな稚ザリは、罠や網に入りにくいからです。ここでやめると、また増えてしまいます。');
		case 24:
			return '1匹も捕れない日が' + ($elm$core$String$fromInt($author$project$Domain$Progress$quietDays) + '日続き、みんなで池じゅうを一斉に調べても、ザリガニは見つかりませんでした。この池のアメリカザリガニは、いなくなりました！\n\nゲームでは短くしていますが、実際には、いないことを確かめるのに長い時間がかかります。水路を通ったり、陸を歩いたりして、よその池からまた入ってくることもあるので、見回りは続きます。\n\nザリガニのいなくなった池では、水草や在来の生きものが戻っていきます。このまま続けて、見守ることもできます。');
		case 25:
			return '回復の目標をすべて達成しました。水草が茂り、メダカやヤゴ、水生昆虫が戻ってきました。ザリガニを完全にゼロにできなくても、低密度に抑え続けることで生態系は回復できるのです。\n\nこのまま遊び続けて、根絶を目指すこともできます。';
		default:
			var r = story.a;
			return A2(
				$elm$core$String$join,
				'\n\n',
				$author$project$Domain$Report$changes(r));
	}
};
var $elm$html$Html$br = _VirtualDom_node('br');
var $elm$html$Html$button = _VirtualDom_node('button');
var $elm$html$Html$Attributes$classList = function (classes) {
	return $elm$html$Html$Attributes$class(
		A2(
			$elm$core$String$join,
			' ',
			A2(
				$elm$core$List$map,
				$elm$core$Tuple$first,
				A2($elm$core$List$filter, $elm$core$Tuple$second, classes))));
};
var $author$project$Domain$Pond$nextSite = function (site) {
	if (site === 1) {
		return $elm$core$Maybe$Just(0);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $elm$html$Html$p = _VirtualDom_node('p');
var $elm$core$Bitwise$shiftRightBy = _Bitwise_shiftRightBy;
var $elm$core$String$repeatHelp = F3(
	function (n, chunk, result) {
		return (n <= 0) ? result : A3(
			$elm$core$String$repeatHelp,
			n >> 1,
			_Utils_ap(chunk, chunk),
			(!(n & 1)) ? result : _Utils_ap(result, chunk));
	});
var $elm$core$String$repeat = F2(
	function (n, chunk) {
		return A3($elm$core$String$repeatHelp, n, chunk, '');
	});
var $author$project$Main$finalEvaluation = function (w) {
	var phase = $author$project$Domain$World$currentPhase(w);
	var goals = $author$project$Domain$World$goals(w);
	var met = $elm$core$List$length(
		A2(
			$elm$core$List$filter,
			function (g) {
				return _Utils_cmp(g.df, g.dZ) > -1;
			},
			goals));
	var aim = $author$project$Domain$Progress$aim(w.k);
	var stars = function () {
		if ($author$project$Domain$World$eradicated(w)) {
			return 3;
		} else {
			switch (phase) {
				case 1:
					return 1;
				case 0:
					return 0;
				default:
					return ((!aim) && (met >= 4)) ? 3 : 2;
			}
		}
	}();
	var message = function () {
		var _v0 = _Utils_Tuple2(stars, aim);
		switch (_v0.a) {
			case 3:
				if (!_v0.b) {
					var _v1 = _v0.b;
					return 'すばらしい！ため池はよみがえりました。';
				} else {
					var _v2 = _v0.b;
					return 'すばらしい！この池のザリガニを根絶しました。';
				}
			case 2:
				if (!_v0.b) {
					var _v3 = _v0.b;
					return 'ザリガニを低密度に抑えられています。この調子で続けましょう。';
				} else {
					var _v4 = _v0.b;
					return 'ザリガニはずっと少なくなりましたが、根絶は確かめられていません。最後の数匹まで追いましょう。';
				}
			case 1:
				return 'ザリガニは減ってきましたが、まだ十分ではありません。稚ザリ対策や池干しを組み合わせてみましょう。';
			default:
				return 'ザリガニの勢いは衰えていません。繁殖力の高さを上回る捕獲が必要です。';
		}
	}();
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('evaluation')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stars')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						_Utils_ap(
							A2($elm$core$String$repeat, stars, '★'),
							A2($elm$core$String$repeat, 3 - stars, '☆')))
					])),
				A2(
				$elm$html$Html$p,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text(
						$elm$core$String$fromInt(
							$author$project$Domain$Progress$years(w.k)) + ('年間の活動お疲れさまでした。' + message))
					])),
				A2(
				$elm$html$Html$p,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text(
						'駆除したザリガニ ' + ($author$project$Main$int(
							$author$project$Domain$World$totalCaught(w)) + ('匹' + ((!aim) ? (' ／ 回復目標 ' + ($elm$core$String$fromInt(met) + ('/' + ($elm$core$String$fromInt(
							$elm$core$List$length(goals)) + ' 達成')))) : ''))))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('hint')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						_Utils_eq(
							$author$project$Domain$Pond$nextSite(w.k),
							$elm$core$Maybe$Nothing) ? '「続ける」でこのまま遊び続けることもできます。' : '次の池へは、いまの結果のままで進めます。習得したスキルと、残ったポイントも持っていきます。')
					]))
			]));
};
var $elm$html$Html$h2 = _VirtualDom_node('h2');
var $author$project$Domain$Report$icon = function (r) {
	var _v0 = r.dS;
	switch (_v0) {
		case 0:
			return '🌸';
		case 1:
			return '🌻';
		case 2:
			return '🍁';
		default:
			return '⛄';
	}
};
var $author$project$Domain$Story$icon = function (story) {
	switch (story.$) {
		case 0:
			return '🏞️';
		case 1:
			return '🏞️';
		case 2:
			return '🌳';
		case 3:
			return '❄️';
		case 4:
			return '🌸';
		case 5:
			return '🕳️';
		case 6:
			return '🥚';
		case 7:
			return '🦞';
		case 8:
			return '⚖️';
		case 9:
			return '📉';
		case 10:
			return '🚰';
		case 11:
			return '🪣';
		case 12:
			return '🌱';
		case 14:
			return '⚖️';
		case 13:
			return '🐟';
		case 15:
			return '🌿';
		case 16:
			return '🟫';
		case 17:
			return '💧';
		case 18:
			return '🪽';
		case 19:
			return '✨';
		case 20:
			return '🥀';
		case 21:
			return '🎣';
		case 22:
			return '🏆';
		case 23:
			return '🔦';
		case 24:
			return '🏆';
		case 25:
			return '🎉';
		default:
			var r = story.a;
			return $author$project$Domain$Report$icon(r);
	}
};
var $elm$core$List$intersperse = F2(
	function (sep, xs) {
		if (!xs.b) {
			return _List_Nil;
		} else {
			var hd = xs.a;
			var tl = xs.b;
			var step = F2(
				function (x, rest) {
					return A2(
						$elm$core$List$cons,
						sep,
						A2($elm$core$List$cons, x, rest));
				});
			var spersed = A3($elm$core$List$foldr, step, _List_Nil, tl);
			return A2($elm$core$List$cons, hd, spersed);
		}
	});
var $elm$virtual_dom$VirtualDom$Normal = function (a) {
	return {$: 0, a: a};
};
var $elm$virtual_dom$VirtualDom$on = _VirtualDom_on;
var $elm$html$Html$Events$on = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$Normal(decoder));
	});
var $elm$html$Html$Events$onClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'click',
		$elm$json$Json$Decode$succeed(msg));
};
var $author$project$Domain$Catches$sumRows = function (rows) {
	var sum = function (f) {
		return $elm$core$List$sum(
			A2(
				$elm$core$List$map,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$second, f),
				rows));
	};
	return {
		cr: sum(
			function ($) {
				return $.cr;
			}),
		cC: sum(
			function ($) {
				return $.cC;
			}),
		cF: sum(
			function ($) {
				return $.cF;
			}),
		cK: sum(
			function ($) {
				return $.cK;
			}),
		cT: sum(
			function ($) {
				return $.cT;
			}),
		ci: sum(
			function ($) {
				return $.ci;
			})
	};
};
var $author$project$Domain$Catches$apportion = F2(
	function (n, values) {
		var whole = $elm$core$List$sum(values);
		var shares = A2(
			$elm$core$List$map,
			function (v) {
				return (whole > 0) ? ((n * v) / whole) : 0;
			},
			values);
		var _short = n - $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Basics$floor, shares));
		var raised = A2(
			$elm$core$List$map,
			$elm$core$Tuple$first,
			A2(
				$elm$core$List$take,
				_short,
				A2(
					$elm$core$List$sortBy,
					$elm$core$Tuple$second,
					A2(
						$elm$core$List$indexedMap,
						F2(
							function (i, v) {
								return _Utils_Tuple2(
									i,
									$elm$core$Basics$floor(v) - v);
							}),
						shares))));
		return (whole > 0) ? A2(
			$elm$core$List$indexedMap,
			F2(
				function (i, v) {
					return A2($elm$core$List$member, i, raised) ? ($elm$core$Basics$floor(v) + 1) : $elm$core$Basics$floor(v);
				}),
			shares) : A2(
			$elm$core$List$map,
			$elm$core$Basics$always(0),
			values);
	});
var $author$project$Domain$Catches$table = function (c) {
	var rowTotals = A2(
		$author$project$Domain$Catches$apportion,
		$elm$core$Basics$round(
			$author$project$Domain$Catches$total(c)),
		A2(
			$elm$core$List$map,
			function (means) {
				return $author$project$Domain$Crayfish$total(
					A2($author$project$Domain$Catches$got, means, c));
			},
			$author$project$Domain$Catches$allMeans));
	var row = F2(
		function (means, n) {
			var caught = A2($author$project$Domain$Catches$got, means, c);
			var _v1 = A2(
				$author$project$Domain$Catches$apportion,
				n,
				_List_fromArray(
					[
						A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Juvenile, caught),
						A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Subadult, caught),
						A2($author$project$Domain$Crayfish$adultsOf, 0, caught),
						A2($author$project$Domain$Crayfish$adultsOf, 1, caught)
					]));
			if ((((_v1.b && _v1.b.b) && _v1.b.b.b) && _v1.b.b.b.b) && (!_v1.b.b.b.b.b)) {
				var juvenile = _v1.a;
				var _v2 = _v1.b;
				var subadult = _v2.a;
				var _v3 = _v2.b;
				var medium = _v3.a;
				var _v4 = _v3.b;
				var large = _v4.a;
				return {
					cr: A2(
						$elm$core$Basics$min,
						medium + large,
						$elm$core$Basics$round(
							$author$project$Domain$Crayfish$brooding(caught))),
					cC: juvenile,
					cF: large,
					cK: medium,
					cT: subadult,
					ci: n
				};
			} else {
				return {cr: 0, cC: 0, cF: 0, cK: 0, cT: 0, ci: n};
			}
		});
	return A2(
		$elm$core$List$filter,
		function (_v0) {
			var r = _v0.b;
			return r.ci > 0;
		},
		A3(
			$elm$core$List$map2,
			F2(
				function (means, n) {
					return _Utils_Tuple2(
						means,
						A2(row, means, n));
				}),
			$author$project$Domain$Catches$allMeans,
			rowTotals));
};
var $elm$html$Html$table = _VirtualDom_node('table');
var $elm$html$Html$tbody = _VirtualDom_node('tbody');
var $elm$html$Html$td = _VirtualDom_node('td');
var $elm$html$Html$th = _VirtualDom_node('th');
var $elm$html$Html$thead = _VirtualDom_node('thead');
var $elm$html$Html$tr = _VirtualDom_node('tr');
var $author$project$Main$catchTable = function (caught) {
	var rows = $author$project$Domain$Catches$table(caught);
	var whole = $author$project$Domain$Catches$sumRows(rows);
	var each = function (means) {
		return A2(
			$elm$core$Maybe$withDefault,
			'–',
			A2(
				$elm$core$Maybe$map,
				$author$project$Domain$Catches$decimal,
				A2($author$project$Domain$Catches$perEffort, means, caught)));
	};
	var cells = F3(
		function (name, r, last) {
			return A2(
				$elm$html$Html$tr,
				_List_Nil,
				A2(
					$elm$core$List$cons,
					A2(
						$elm$html$Html$th,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(name)
							])),
					A2(
						$elm$core$List$cons,
						A2(
							$elm$html$Html$td,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('catch-total')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$elm$core$String$fromInt(r.ci))
								])),
						_Utils_ap(
							A2(
								$elm$core$List$map,
								function (n) {
									return A2(
										$elm$html$Html$td,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(
												$elm$core$String$fromInt(n))
											]));
								},
								_List_fromArray(
									[r.cC, r.cT, r.cK, r.cF])),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$td,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(last)
										]))
								])))));
		});
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('catch-table')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$table,
				_List_Nil,
				_List_fromArray(
					[
						A2(
						$elm$html$Html$thead,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$tr,
								_List_Nil,
								A2(
									$elm$core$List$map,
									function (t) {
										return A2(
											$elm$html$Html$th,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text(t)
												]));
									},
									_List_fromArray(
										['', '合計', '稚ザリ', 'S', 'M', 'L', '1回あたり'])))
							])),
						A2(
						$elm$html$Html$tbody,
						_List_Nil,
						_Utils_ap(
							A2(
								$elm$core$List$map,
								function (_v0) {
									var means = _v0.a;
									var r = _v0.b;
									return A3(
										cells,
										$author$project$Domain$Catches$label(means),
										r,
										each(means));
								},
								rows),
							($elm$core$List$length(rows) > 1) ? _List_fromArray(
								[
									A3(cells, '合計', whole, '')
								]) : _List_Nil))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('hint')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						_Utils_ap(
							(whole.cr > 0) ? ('M・Lのうち抱卵メスは' + ($elm$core$String$fromInt(whole.cr) + '匹。')) : '',
							A2(
								$elm$core$List$any,
								A2(
									$elm$core$Basics$composeR,
									$elm$core$Tuple$first,
									$elm$core$Basics$eq(4)),
								rows) ? '罠は1個1日あたりの数。' : ''))
					]))
			]));
};
var $elm$html$Html$strong = _VirtualDom_node('strong');
var $author$project$Main$reportTable = function (r) {
	var row = F3(
		function (label, unit, f) {
			return A2(
				$elm$html$Html$tr,
				_List_Nil,
				_List_fromArray(
					[
						A2(
						$elm$html$Html$th,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(label)
							])),
						A2(
						$elm$html$Html$td,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								_Utils_ap(
									$elm$core$String$fromInt(
										f(r.gV)),
									unit))
							])),
						A2(
						$elm$html$Html$td,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text('→')
							])),
						A2(
						$elm$html$Html$td,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								_Utils_ap(
									$elm$core$String$fromInt(
										f(r.fH)),
									unit))
							]))
					]));
		});
	var remainingText = function (mark) {
		return A2(
			$elm$core$Maybe$withDefault,
			'–',
			A2(
				$elm$core$Maybe$map,
				function (n) {
					return '約' + ($elm$core$String$fromInt(n) + '匹');
				},
				mark.iz));
	};
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('season-report')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$table,
				_List_Nil,
				_List_fromArray(
					[
						A2(
						$elm$html$Html$thead,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$tr,
								_List_Nil,
								_List_fromArray(
									[
										A2($elm$html$Html$th, _List_Nil, _List_Nil),
										A2(
										$elm$html$Html$th,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(r.gV.hq)
											])),
										A2($elm$html$Html$th, _List_Nil, _List_Nil),
										A2(
										$elm$html$Html$th,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(r.fH.hq)
											]))
									]))
							])),
						A2(
						$elm$html$Html$tbody,
						_List_Nil,
						_List_fromArray(
							[
								A3(
								row,
								'池の回復',
								'%',
								function ($) {
									return $.iy;
								}),
								A3(
								row,
								'水草',
								'%',
								function ($) {
									return $.gz;
								}),
								A3(
								row,
								'透明度',
								'cm',
								function ($) {
									return $.iQ;
								}),
								A3(
								row,
								'協力者',
								'人',
								function ($) {
									return $.fg;
								}),
								A3(
								row,
								'罠',
								'個',
								function ($) {
									return $.iR;
								}),
								function () {
								var _v0 = r.fH.iz;
								if (!_v0.$) {
									return A2(
										$elm$html$Html$tr,
										_List_Nil,
										_List_fromArray(
											[
												A2(
												$elm$html$Html$th,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text('残りの推定')
													])),
												A2(
												$elm$html$Html$td,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text(
														remainingText(r.gV))
													])),
												A2(
												$elm$html$Html$td,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text('→')
													])),
												A2(
												$elm$html$Html$td,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text(
														remainingText(r.fH))
													]))
											]));
								} else {
									return $elm$html$Html$text('');
								}
							}()
							]))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('report-caught')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🦞 この' + ($author$project$Domain$Calendar$seasonLabel(r.dS) + 'に駆除したザリガニ ')),
						A2(
						$elm$html$Html$strong,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Main$int(
									$author$project$Domain$Catches$total(r.da)) + '匹')
							]))
					])),
				($elm$core$Basics$round(
				$author$project$Domain$Catches$total(r.da)) > 0) ? $author$project$Main$catchTable(r.da) : $elm$html$Html$text('')
			]));
};
var $author$project$Domain$Trouble$explanation = function (trouble) {
	switch (trouble) {
		case 0:
			return '抱卵メスは、巣穴からほとんど出てきません。';
		case 1:
			return '芽生えても、ザリガニに食べられてしまいます。池底の泥には、水草のタネが眠っています。';
		case 2:
			return '水草が育つ季節ですが、芽生えるそばからザリガニに食べられています。';
		case 3:
			return '捕った分を、育って加わる成体が埋めています。';
		case 4:
			return '浅場と、水深40cm〜1mの所の混みぐあいが、同じくらいになりました。';
		case 5:
			return '餌に寄ってきて捕まるのは、おもにLサイズです。Mサイズも卵を産みます。';
		case 6:
			return 'ザリガニに食べられるうえ、つかまる水草も足りません。';
		default:
			return '少なくなったザリガニは、石や水草の陰に散らばっています。';
	}
};
var $elm$html$Html$h3 = _VirtualDom_node('h3');
var $author$project$Domain$Trouble$headline = function (trouble) {
	switch (trouble) {
		case 0:
			return '抱卵メスが巣穴にこもっていた';
		case 1:
			return '水草が戻らないまま、冬を迎えた';
		case 2:
			return '水草の芽が食べられ、増えなかった';
		case 3:
			return '捕り続けても、まだ多く見かける';
		case 4:
			return '浅場より深い所にも、多く残っている';
		case 5:
			return '残っている成体は、Mサイズが多い';
		case 6:
			return 'ミズカマキリが減った';
		default:
			return '数が減り、見つけにくくなった';
	}
};
var $author$project$Domain$Trouble$icon = function (trouble) {
	switch (trouble) {
		case 0:
			return '🕳️';
		case 1:
			return '🍂';
		case 2:
			return '🌱';
		case 3:
			return '🦞';
		case 4:
			return '🌊';
		case 5:
			return '🦐';
		case 6:
			return '🥀';
		default:
			return '🔍';
	}
};
var $author$project$Main$reportTroubles = function (r) {
	return $elm$core$List$isEmpty(r.iS) ? _List_Nil : _List_fromArray(
		[
			A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('report-troubles')
				]),
			A2(
				$elm$core$List$cons,
				A2(
					$elm$html$Html$h3,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('池の困りごと')
						])),
				A2(
					$elm$core$List$map,
					function (t) {
						return A2(
							$elm$html$Html$p,
							_List_Nil,
							_List_fromArray(
								[
									A2(
									$elm$html$Html$strong,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(
											$author$project$Domain$Trouble$icon(t) + (' ' + $author$project$Domain$Trouble$headline(t)))
										])),
									A2($elm$html$Html$br, _List_Nil, _List_Nil),
									$elm$html$Html$text(
									$author$project$Domain$Trouble$explanation(t))
								]));
					},
					r.iS)))
		]);
};
var $author$project$Domain$Pond$siteName = function (site) {
	if (!site) {
		return '谷あいのため池';
	} else {
		return '棚田の小さな池';
	}
};
var $author$project$Domain$Report$title = function (r) {
	return $elm$core$String$fromInt(r.hd) + ('年目 ' + ($author$project$Domain$Calendar$seasonLabel(r.dS) + 'のレポート'));
};
var $author$project$Domain$Story$title = function (story) {
	switch (story.$) {
		case 1:
			return '次は、谷あいのため池へ';
		case 0:
			if (!story.a) {
				var _v1 = story.a;
				return 'ため池にアメリカザリガニが大繁殖！';
			} else {
				var _v2 = story.a;
				return '棚田の小さな池にもアメリカザリガニが！';
			}
		case 2:
			return 'スキルポイントが貯まった';
		case 3:
			return '冬が来た：ザリガニは巣穴へ';
		case 4:
			return '春：ザリガニが動き出す';
		case 5:
			return '繁殖期：メスが巣穴で抱卵中';
		case 6:
			return '稚ザリが巣穴から出てきた';
		case 7:
			return '残っていたメスが稚ザリを放った！';
		case 8:
			return '大きな個体が減ると、稚ザリが増える？';
		case 9:
			return '低密度化を達成！';
		case 10:
			return '池干し（かいぼり）開始';
		case 11:
			return 'かいぼりの成果';
		case 12:
			return '干した池底から水草が芽吹いた';
		case 14:
			return '釣ったザリガニはどうする？';
		case 13:
			return 'コイを放流しました';
		case 15:
			return '水草が戻ってきた';
		case 16:
			return '池の水が濁っている';
		case 17:
			return '水が澄んできた！';
		case 18:
			return 'ヤゴが増えている！';
		case 19:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + 'が飛来した！';
		case 20:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + 'が池からいなくなった';
		case 21:
			var r = story.a;
			return '釣り大会を開きました（' + ($elm$core$String$fromInt(r.da) + '匹）');
		case 22:
			return '根絶達成！';
		case 23:
			return 'まだ残っていた！';
		case 24:
			return '根絶を確認しました！';
		case 25:
			return 'この池はよみがえりました！';
		default:
			var r = story.a;
			return $author$project$Domain$Report$title(r);
	}
};
var $author$project$Main$dialogView = function (model) {
	var _v0 = model.S;
	if (_v0.b) {
		var story = _v0.a;
		var restart = function () {
			switch (story.$) {
				case 26:
					var r = story.a;
					return r.hI;
				case 22:
					return true;
				case 24:
					return true;
				case 25:
					return true;
				default:
					return false;
			}
		}();
		var paragraphs = A2(
			$elm$core$List$map,
			function (para) {
				return A2(
					$elm$html$Html$p,
					_List_Nil,
					A2(
						$elm$core$List$intersperse,
						A2($elm$html$Html$br, _List_Nil, _List_Nil),
						A2(
							$elm$core$List$map,
							$elm$html$Html$text,
							A2($elm$core$String$split, '\n', para))));
			},
			A2(
				$elm$core$List$filter,
				$elm$core$Basics$neq(''),
				A2(
					$elm$core$String$split,
					'\n\n',
					$author$project$Domain$Story$body(story))));
		var isReport = function () {
			if (story.$ === 26) {
				return true;
			} else {
				return false;
			}
		}();
		var _final = function () {
			if (story.$ === 26) {
				var r = story.a;
				return r.hI ? _List_fromArray(
					[
						$author$project$Main$finalEvaluation(model.h)
					]) : _List_Nil;
			} else {
				return _List_Nil;
			}
		}();
		var again = A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('secondary-button'),
					$elm$html$Html$Events$onClick($author$project$Main$Restart)
				]),
			_List_fromArray(
				[
					$elm$html$Html$text('最初からやり直す')
				]));
		var buttons = function () {
			var _v3 = _Utils_Tuple2(
				restart,
				$author$project$Domain$Pond$nextSite(model.h.k));
			if (!_v3.a) {
				return _List_fromArray(
					[
						A2(
						$elm$html$Html$button,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('start'),
								$elm$html$Html$Events$onClick($author$project$Main$CloseDialog)
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('続ける')
							]))
					]);
			} else {
				if (!_v3.b.$) {
					var next = _v3.b.a;
					return _List_fromArray(
						[
							A2(
							$elm$html$Html$button,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('start'),
									$elm$html$Html$Events$onClick(
									$author$project$Main$MoveOn(next))
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									'次の池へ：' + $author$project$Domain$Pond$siteName(next))
								])),
							A2(
							$elm$html$Html$button,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('secondary-button'),
									$elm$html$Html$Events$onClick($author$project$Main$CloseDialog)
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('この池を続ける')
								])),
							again
						]);
				} else {
					var _v4 = _v3.b;
					return _List_fromArray(
						[
							A2(
							$elm$html$Html$button,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('start'),
									$elm$html$Html$Events$onClick($author$project$Main$CloseDialog)
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('続ける')
								])),
							again,
							A2(
							$elm$html$Html$button,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('secondary-button'),
									$elm$html$Html$Events$onClick($author$project$Main$ChooseAgain)
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('池を選ぶ')
								]))
						]);
				}
			}
		}();
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('overlay')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('dialog'),
							$elm$html$Html$Attributes$classList(
							_List_fromArray(
								[
									_Utils_Tuple2('report', isReport)
								]))
						]),
					_Utils_ap(
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('dialog-icon')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Domain$Story$icon(story))
									])),
								A2(
								$elm$html$Html$h2,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Domain$Story$title(story))
									]))
							]),
						_Utils_ap(
							function () {
								if (story.$ === 26) {
									var r = story.a;
									return _List_fromArray(
										[
											$author$project$Main$reportTable(r)
										]);
								} else {
									return _List_Nil;
								}
							}(),
							_Utils_ap(
								paragraphs,
								_Utils_ap(
									function () {
										if (story.$ === 26) {
											var r = story.a;
											return $author$project$Main$reportTroubles(r);
										} else {
											return _List_Nil;
										}
									}(),
									_Utils_ap(
										_final,
										_List_fromArray(
											[
												A2(
												$elm$html$Html$div,
												_List_fromArray(
													[
														$elm$html$Html$Attributes$class('dialog-buttons')
													]),
												buttons)
											])))))))
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$layoutClass = function (layout) {
	switch (layout) {
		case 0:
			return 'wide';
		case 1:
			return 'low';
		default:
			return 'tall';
	}
};
var $author$project$Main$Open = function (a) {
	return {$: 16, a: a};
};
var $elm$virtual_dom$VirtualDom$attribute = F2(
	function (key, value) {
		return A2(
			_VirtualDom_attribute,
			_VirtualDom_noOnOrFormAction(key),
			_VirtualDom_noJavaScriptOrHtmlUri(value));
	});
var $elm$html$Html$Attributes$attribute = $elm$virtual_dom$VirtualDom$attribute;
var $author$project$Main$SkillTab = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$World$nextPoint = function (w) {
	var caught = $author$project$Domain$World$totalCaught(w);
	var n = A2($author$project$Domain$Skill$pointsFrom, w.k, caught);
	var from = A2($author$project$Domain$Skill$caughtFor, w.k, n);
	var to = A2($author$project$Domain$Skill$caughtFor, w.k, n + 1);
	return {
		b5: (caught - from) / (to - from),
		iz: A2(
			$elm$core$Basics$max,
			1,
			$elm$core$Basics$ceiling(to - caught))
	};
};
var $author$project$Main$pct = function (ratio) {
	return $elm$core$String$fromFloat(
		100 * A3($elm$core$Basics$clamp, 0, 1, ratio)) + '%';
};
var $elm$virtual_dom$VirtualDom$style = _VirtualDom_style;
var $elm$html$Html$Attributes$style = $elm$virtual_dom$VirtualDom$style;
var $author$project$Main$treeButton = function (w) {
	var ready = A2(
		$elm$core$List$any,
		function (s) {
			return _Utils_eq(
				A2($author$project$Domain$World$learnable, s, w),
				$elm$core$Result$Ok(0));
		},
		$author$project$Domain$Skill$all(w.k));
	var left = $author$project$Domain$World$pointsLeft(w);
	return A2(
		$elm$html$Html$button,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$classList(
				_List_fromArray(
					[
						_Utils_Tuple2('tree-button', true),
						_Utils_Tuple2('ready', ready)
					])),
				$elm$html$Html$Attributes$title('メニューのスキルを開く。ザリガニを捕まえるとポイントが貯まります'),
				$elm$html$Html$Events$onClick(
				$author$project$Main$Open(
					$author$project$Main$Menu(
						$author$project$Main$SkillTab($elm$core$Maybe$Nothing))))
			]),
		_List_fromArray(
			[
				$elm$html$Html$text('🌳 スキル'),
				(left > 0) ? A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('tree-badge')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						$elm$core$String$fromInt(left))
					])) : $elm$html$Html$text(''),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('ware-progress'),
						A2(
						$elm$html$Html$Attributes$style,
						'width',
						$author$project$Main$pct(
							$author$project$Domain$World$nextPoint(w).b5))
					]),
				_List_Nil)
			]));
};
var $author$project$Main$menuButtons = function (w) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel-buttons')
			]),
		_List_fromArray(
			[
				$author$project$Main$treeButton(w),
				A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('details-button'),
						A2($elm$html$Html$Attributes$attribute, 'aria-label', 'メニュー'),
						$elm$html$Html$Attributes$title('時間を止めて、レポート・スキル・グラフ・できごとを見る（Esc）'),
						$elm$html$Html$Events$onClick(
						$author$project$Main$Open(
							$author$project$Main$Menu(
								$author$project$Main$ReportTab(0))))
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('pause-mark')
							]),
						_List_Nil),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('details-word')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('メニュー')
							]))
					]))
			]));
};
var $author$project$Main$ChartTab = {$: 2};
var $author$project$Main$EventTab = {$: 3};
var $author$project$Main$LearnSkill = function (a) {
	return {$: 18, a: a};
};
var $elm$svg$Svg$Attributes$class = _VirtualDom_attribute('class');
var $elm$svg$Svg$Attributes$fill = _VirtualDom_attribute('fill');
var $elm$svg$Svg$trustedNode = _VirtualDom_nodeNS('http://www.w3.org/2000/svg');
var $elm$svg$Svg$g = $elm$svg$Svg$trustedNode('g');
var $elm$svg$Svg$line = $elm$svg$Svg$trustedNode('line');
var $elm$core$List$map3 = _List_map3;
var $elm$svg$Svg$Attributes$opacity = _VirtualDom_attribute('opacity');
var $elm$svg$Svg$Attributes$points = _VirtualDom_attribute('points');
var $elm$svg$Svg$polygon = $elm$svg$Svg$trustedNode('polygon');
var $elm$svg$Svg$polyline = $elm$svg$Svg$trustedNode('polyline');
var $elm$svg$Svg$Attributes$preserveAspectRatio = _VirtualDom_attribute('preserveAspectRatio');
var $elm$core$List$repeatHelp = F3(
	function (result, n, value) {
		repeatHelp:
		while (true) {
			if (n <= 0) {
				return result;
			} else {
				var $temp$result = A2($elm$core$List$cons, value, result),
					$temp$n = n - 1,
					$temp$value = value;
				result = $temp$result;
				n = $temp$n;
				value = $temp$value;
				continue repeatHelp;
			}
		}
	});
var $elm$core$List$repeat = F2(
	function (n, value) {
		return A3($elm$core$List$repeatHelp, _List_Nil, n, value);
	});
var $elm$svg$Svg$Attributes$stroke = _VirtualDom_attribute('stroke');
var $elm$svg$Svg$Attributes$strokeLinejoin = _VirtualDom_attribute('stroke-linejoin');
var $elm$svg$Svg$Attributes$strokeWidth = _VirtualDom_attribute('stroke-width');
var $elm$svg$Svg$svg = $elm$svg$Svg$trustedNode('svg');
var $elm$svg$Svg$text = $elm$virtual_dom$VirtualDom$text;
var $elm$svg$Svg$title = $elm$svg$Svg$trustedNode('title');
var $elm$svg$Svg$Attributes$viewBox = _VirtualDom_attribute('viewBox');
var $elm$svg$Svg$Attributes$x1 = _VirtualDom_attribute('x1');
var $elm$svg$Svg$Attributes$x2 = _VirtualDom_attribute('x2');
var $elm$svg$Svg$Attributes$y1 = _VirtualDom_attribute('y1');
var $elm$svg$Svg$Attributes$y2 = _VirtualDom_attribute('y2');
var $author$project$View$Charts$stacked = F2(
	function (_v0, layers) {
		var w = _v0.d0;
		var h = _v0.dq;
		var label = _v0.ep;
		var tops = $elm$core$List$reverse(
			A3(
				$elm$core$List$foldl,
				F2(
					function (layer, acc) {
						if (acc.b) {
							var prev = acc.a;
							return A2(
								$elm$core$List$cons,
								A3($elm$core$List$map2, $elm$core$Basics$add, prev, layer.iV),
								acc);
						} else {
							return _List_fromArray(
								[layer.iV]);
						}
					}),
				_List_Nil,
				layers));
		var top = A2(
			$elm$core$Basics$max,
			1,
			A2(
				$elm$core$Maybe$withDefault,
				1,
				A2(
					$elm$core$Maybe$andThen,
					$elm$core$List$maximum,
					$elm$core$List$head(
						$elm$core$List$reverse(tops)))));
		var pad = 2;
		var y = function (v) {
			return (h - pad) - (((h - (2 * pad)) * A2($elm$core$Basics$max, 0, v)) / top);
		};
		var n = A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Maybe$map,
				$elm$core$List$length,
				$elm$core$List$head(tops)));
		var x = function (i) {
			return (n <= 1) ? (w / 2) : (pad + (((w - (2 * pad)) * i) / (n - 1)));
		};
		var pointsOf = function (values) {
			return A2(
				$elm$core$List$indexedMap,
				F2(
					function (i, v) {
						return $elm$core$String$fromFloat(
							x(i)) + (',' + $elm$core$String$fromFloat(
							y(v)));
					}),
				values);
		};
		var bottoms = A2(
			$elm$core$List$cons,
			A2($elm$core$List$repeat, n, 0),
			tops);
		var band = F3(
			function (layer, upper, lower) {
				return A2(
					$elm$svg$Svg$g,
					_List_Nil,
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$polygon,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$points(
									A2(
										$elm$core$String$join,
										' ',
										_Utils_ap(
											pointsOf(upper),
											$elm$core$List$reverse(
												pointsOf(lower))))),
									$elm$svg$Svg$Attributes$fill(layer.R),
									$elm$svg$Svg$Attributes$opacity('0.75')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$polyline,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$points(
									A2(
										$elm$core$String$join,
										' ',
										pointsOf(upper))),
									$elm$svg$Svg$Attributes$fill('none'),
									$elm$svg$Svg$Attributes$stroke(layer.R),
									$elm$svg$Svg$Attributes$strokeWidth('1.5'),
									$elm$svg$Svg$Attributes$strokeLinejoin('round')
								]),
							_List_Nil)
						]));
			});
		return A2(
			$elm$svg$Svg$svg,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$viewBox(
					'0 0 ' + ($elm$core$String$fromFloat(w) + (' ' + $elm$core$String$fromFloat(h)))),
					$elm$svg$Svg$Attributes$preserveAspectRatio('none'),
					$elm$svg$Svg$Attributes$class('spark stacked')
				]),
			A2(
				$elm$core$List$cons,
				A2(
					$elm$svg$Svg$title,
					_List_Nil,
					_List_fromArray(
						[
							$elm$svg$Svg$text(
							label + ('（最大 ' + ($elm$core$String$fromInt(
								$elm$core$Basics$round(top)) + '）')))
						])),
				A2(
					$elm$core$List$cons,
					A2(
						$elm$svg$Svg$line,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$x1('0'),
								$elm$svg$Svg$Attributes$x2(
								$elm$core$String$fromFloat(w)),
								$elm$svg$Svg$Attributes$y1(
								$elm$core$String$fromFloat(h - pad)),
								$elm$svg$Svg$Attributes$y2(
								$elm$core$String$fromFloat(h - pad)),
								$elm$svg$Svg$Attributes$stroke('#d9d4c7'),
								$elm$svg$Svg$Attributes$strokeWidth('1')
							]),
						_List_Nil),
					(n >= 2) ? A4($elm$core$List$map3, band, layers, tops, bottoms) : _List_Nil)));
	});
var $author$project$Main$layeredChart = F4(
	function (name, layers, counts, records) {
		var whole = $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Tuple$second, counts));
		var countOf = function (layer) {
			return $elm$core$List$sum(
				A2(
					$elm$core$List$map,
					$elm$core$Tuple$second,
					A2(
						$elm$core$List$filter,
						function (_v0) {
							var n = _v0.a;
							return _Utils_eq(n, layer.gr);
						},
						counts)));
		};
		var legendRow = function (layer) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('legend-group')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('legend-item legend-name')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('swatch'),
										A2($elm$html$Html$Attributes$style, 'background', layer.R)
									]),
								_List_Nil),
								$elm$html$Html$text(layer.gr)
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('num legend-total')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$elm$core$String$fromInt(
									countOf(layer)) + '匹')
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('num')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Main$int(
									(100 * countOf(layer)) / A2($elm$core$Basics$max, 1, whole)) + '%')
							]))
					]));
		};
		var used = A2(
			$elm$core$List$filter,
			function (layer) {
				return countOf(layer) > 0;
			},
			layers);
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('crayfish-chart')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							A2($elm$html$Html$Attributes$style, 'height', '110px')
						]),
					_List_fromArray(
						[
							A2(
							$author$project$View$Charts$stacked,
							{dq: 110, ep: name, d0: 240},
							A2(
								$elm$core$List$map,
								function (layer) {
									return {
										R: layer.R,
										iV: A2($elm$core$List$map, layer.a8, records)
									};
								},
								used))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('chart-legend')
						]),
					A2(
						$elm$core$List$map,
						legendRow,
						$elm$core$List$reverse(used)))
				]));
	});
var $elm$core$Tuple$mapBoth = F3(
	function (funcA, funcB, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		return _Utils_Tuple2(
			funcA(x),
			funcB(y));
	});
var $author$project$Main$meansLayers = function () {
	var color = function (means) {
		switch (means) {
			case 0:
				return '#e39a3c';
			case 1:
				return '#2f7fb8';
			case 2:
				return '#8a63b8';
			case 3:
				return '#7a5a45';
			case 4:
				return '#c0392b';
			case 5:
				return '#2f9c8a';
			default:
				return '#66788a';
		}
	};
	return A2(
		$elm$core$List$map,
		function (means) {
			return {
				R: color(means),
				gr: $author$project$Domain$Catches$label(means),
				a8: A2(
					$elm$core$Basics$composeR,
					$author$project$Domain$Catches$got(means),
					$author$project$Domain$Crayfish$total)
			};
		},
		$author$project$Domain$Catches$allMeans);
}();
var $author$project$Main$sizeLayers = _List_fromArray(
	[
		{
		R: '#f7c6bd',
		gr: '稚ザリ',
		a8: $author$project$Domain$Crayfish$get($author$project$Domain$Crayfish$Juvenile)
	},
		{
		R: '#eda092',
		gr: 'S',
		a8: $author$project$Domain$Crayfish$get($author$project$Domain$Crayfish$Subadult)
	},
		{
		R: '#d9604f',
		gr: 'M',
		a8: $author$project$Domain$Crayfish$adultsOf(0)
	},
		{
		R: '#9b1515',
		gr: 'L',
		a8: $author$project$Domain$Crayfish$adultsOf(1)
	}
	]);
var $elm$svg$Svg$circle = $elm$svg$Svg$trustedNode('circle');
var $elm$svg$Svg$Attributes$cx = _VirtualDom_attribute('cx');
var $elm$svg$Svg$Attributes$cy = _VirtualDom_attribute('cy');
var $elm$svg$Svg$Attributes$height = _VirtualDom_attribute('height');
var $elm$svg$Svg$Attributes$r = _VirtualDom_attribute('r');
var $elm$svg$Svg$Attributes$strokeLinecap = _VirtualDom_attribute('stroke-linecap');
var $elm$svg$Svg$Attributes$width = _VirtualDom_attribute('width');
var $author$project$View$Charts$sparkline = F2(
	function (_v0, values) {
		var color = _v0.R;
		var w = _v0.d0;
		var h = _v0.dq;
		var label = _v0.ep;
		var top = A2(
			$elm$core$Basics$max,
			1,
			A2(
				$elm$core$Maybe$withDefault,
				1,
				$elm$core$List$maximum(values)));
		var pad = 2;
		var y = function (v) {
			return (h - pad) - (((h - (2 * pad)) * v) / top);
		};
		var n = $elm$core$List$length(values);
		var x = function (i) {
			return (n <= 1) ? (w / 2) : (pad + (((w - (2 * pad)) * i) / (n - 1)));
		};
		var points = A2(
			$elm$core$String$join,
			' ',
			A2(
				$elm$core$List$indexedMap,
				F2(
					function (i, v) {
						return $elm$core$String$fromFloat(
							x(i)) + (',' + $elm$core$String$fromFloat(
							y(v)));
					}),
				values));
		var last = $elm$core$List$head(
			$elm$core$List$reverse(values));
		var area = $elm$core$String$fromFloat(
			x(0)) + (',' + ($elm$core$String$fromFloat(h - pad) + (' ' + (points + (' ' + ($elm$core$String$fromFloat(
			x(n - 1)) + (',' + $elm$core$String$fromFloat(h - pad))))))));
		return A2(
			$elm$svg$Svg$svg,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$viewBox(
					'0 0 ' + ($elm$core$String$fromFloat(w) + (' ' + $elm$core$String$fromFloat(h)))),
					$elm$svg$Svg$Attributes$width(
					$elm$core$String$fromFloat(w)),
					$elm$svg$Svg$Attributes$height(
					$elm$core$String$fromFloat(h)),
					$elm$svg$Svg$Attributes$class('spark')
				]),
			A2(
				$elm$core$List$cons,
				A2(
					$elm$svg$Svg$title,
					_List_Nil,
					_List_fromArray(
						[
							$elm$svg$Svg$text(
							label + ('（最大 ' + ($elm$core$String$fromInt(
								$elm$core$Basics$round(top)) + '）')))
						])),
				A2(
					$elm$core$List$cons,
					A2(
						$elm$svg$Svg$line,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$x1('0'),
								$elm$svg$Svg$Attributes$x2(
								$elm$core$String$fromFloat(w)),
								$elm$svg$Svg$Attributes$y1(
								$elm$core$String$fromFloat(h - pad)),
								$elm$svg$Svg$Attributes$y2(
								$elm$core$String$fromFloat(h - pad)),
								$elm$svg$Svg$Attributes$stroke('#d9d4c7'),
								$elm$svg$Svg$Attributes$strokeWidth('1')
							]),
						_List_Nil),
					_Utils_ap(
						(n >= 2) ? _List_fromArray(
							[
								A2(
								$elm$svg$Svg$polygon,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$points(area),
										$elm$svg$Svg$Attributes$fill(color),
										$elm$svg$Svg$Attributes$opacity('0.12')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$polyline,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$points(points),
										$elm$svg$Svg$Attributes$fill('none'),
										$elm$svg$Svg$Attributes$stroke(color),
										$elm$svg$Svg$Attributes$strokeWidth('2'),
										$elm$svg$Svg$Attributes$strokeLinejoin('round'),
										$elm$svg$Svg$Attributes$strokeLinecap('round')
									]),
								_List_Nil)
							]) : _List_Nil,
						function () {
							if (!last.$) {
								var v = last.a;
								return _List_fromArray(
									[
										A2(
										$elm$svg$Svg$circle,
										_List_fromArray(
											[
												$elm$svg$Svg$Attributes$cx(
												$elm$core$String$fromFloat(
													x(n - 1))),
												$elm$svg$Svg$Attributes$cy(
												$elm$core$String$fromFloat(
													y(v))),
												$elm$svg$Svg$Attributes$r('2.5'),
												$elm$svg$Svg$Attributes$fill(color)
											]),
										_List_Nil)
									]);
							} else {
								return _List_Nil;
							}
						}()))));
	});
var $author$project$Main$chartsPanel = function (w) {
	var weeks = $elm$core$List$reverse(
		$author$project$Domain$World$weeklyCatches(w));
	var totals = $elm$core$List$reverse(
		A2(
			$elm$core$List$cons,
			w.da,
			A2(
				$elm$core$List$map,
				function ($) {
					return $.da;
				},
				w.a3)));
	var rows = $author$project$Domain$Catches$table(w.da);
	var whole = $author$project$Domain$Catches$sumRows(rows);
	var remainingPanel = function (now) {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('panel')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('panel-head')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$h3,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('📊 残りの推定')
								])),
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('num')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									'約' + ($author$project$Main$approx(
										$author$project$Domain$Crayfish$total(now)) + '匹'))
								]))
						])),
					A4(
					$author$project$Main$layeredChart,
					'残っているザリガニの推定',
					$author$project$Main$sizeLayers,
					A2(
						$elm$core$List$map,
						function (layer) {
							return _Utils_Tuple2(
								layer.gr,
								$author$project$Domain$Report$approximate(
									layer.a8(now)));
						},
						$author$project$Main$sizeLayers),
					A2(
						$elm$core$List$map,
						function ($) {
							return $.a;
						},
						$elm$core$List$reverse(
							A2(
								$elm$core$List$filter,
								function ($) {
									return $.gZ;
								},
								w.a3)))),
					A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('hint')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							'推定を始めてからの推移（週に1回更新）。M・Lのうち、抱卵メスは約' + ($author$project$Main$approx(
								$author$project$Domain$Crayfish$brooding(now)) + '匹'))
						]))
				]));
	};
	var rateSeries = function (_v1) {
		var means = _v1.a;
		var color = _v1.b;
		var _v0 = _Utils_Tuple2(
			$author$project$Domain$Catches$effortLabel(means),
			A2(
				$elm$core$List$filterMap,
				$author$project$Domain$Catches$perEffort(means),
				weeks));
		if ((!_v0.a.$) && _v0.b.b) {
			var unit = _v0.a.a;
			var values = _v0.b;
			var name = $author$project$Domain$Catches$label(means) + ('（' + (unit + 'あたり）'));
			return _List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('series')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('series-label')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_Nil,
									_List_fromArray(
										[
											$elm$html$Html$text(name)
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('num')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											A2(
												$elm$core$Maybe$withDefault,
												'',
												A2(
													$elm$core$Maybe$map,
													$author$project$Domain$Catches$decimal,
													$elm$core$List$head(
														$elm$core$List$reverse(values)))))
										]))
								])),
							A2(
							$author$project$View$Charts$sparkline,
							{R: color, dq: 30, ep: name, d0: 200},
							values)
						]))
				]);
		} else {
			return _List_Nil;
		}
	};
	var rates = A2(
		$elm$core$List$concatMap,
		rateSeries,
		A3(
			$elm$core$List$map2,
			F2(
				function (means, layer) {
					return _Utils_Tuple2(means, layer.R);
				}),
			$author$project$Domain$Catches$allMeans,
			$author$project$Main$meansLayers));
	var history = $elm$core$List$reverse(w.a3);
	var series = F4(
		function (label, color, pick, current) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('series')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('series-label')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$span,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(label)
									])),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('num')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(current)
									]))
							])),
						A2(
						$author$project$View$Charts$sparkline,
						{R: color, dq: 30, ep: label, d0: 200},
						A2($elm$core$List$map, pick, history))
					]));
		});
	var _native = F2(
		function (n, color) {
			return A4(
				series,
				$author$project$Domain$Natives$label(n),
				color,
				function (s) {
					return A2($author$project$Domain$Natives$get, n, s.ic);
				},
				$author$project$Main$int(
					A2($author$project$Domain$Natives$get, n, w.ic)));
		});
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('more')
			]),
		_List_fromArray(
			[
				A2(
				$elm$core$Maybe$withDefault,
				$elm$html$Html$text(''),
				A2(
					$elm$core$Maybe$map,
					remainingPanel,
					$author$project$Domain$World$estimate(w))),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('panel-head')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h3,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('🦞 これまでの駆除（累計）')
									])),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('num')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$elm$core$String$fromInt(whole.ci) + '匹')
									]))
							])),
						(!whole.ci) ? A2(
						$elm$html$Html$p,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('hint')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('まだ記録がありません')
							])) : A2(
						$elm$html$Html$div,
						_List_Nil,
						_List_fromArray(
							[
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('section-label')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('手段ごと')
									])),
								A4(
								$author$project$Main$layeredChart,
								'手段ごとの駆除数',
								$author$project$Main$meansLayers,
								A2(
									$elm$core$List$map,
									A2(
										$elm$core$Tuple$mapBoth,
										$author$project$Domain$Catches$label,
										function ($) {
											return $.ci;
										}),
									rows),
								totals),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('section-label')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('大きさごと')
									])),
								A4(
								$author$project$Main$layeredChart,
								'大きさごとの駆除数',
								$author$project$Main$sizeLayers,
								_List_fromArray(
									[
										_Utils_Tuple2('稚ザリ', whole.cC),
										_Utils_Tuple2('S', whole.cT),
										_Utils_Tuple2('M', whole.cK),
										_Utils_Tuple2('L', whole.cF)
									]),
								A2($elm$core$List$map, $author$project$Domain$Catches$census, totals)),
								(whole.cr > 0) ? A2(
								$elm$html$Html$p,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('hint')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										'M・Lのうち、抱卵メスは' + ($elm$core$String$fromInt(whole.cr) + '匹'))
									])) : $elm$html$Html$text('')
							]))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel')
					]),
				A2(
					$elm$core$List$cons,
					A2(
						$elm$html$Html$h3,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text('🔎 週ごとの駆除')
							])),
					A2(
						$elm$core$List$cons,
						A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('series')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('series-label')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$span,
											_List_Nil,
											_List_fromArray(
												[
													$elm$html$Html$text('1週間の駆除')
												])),
											A2(
											$elm$html$Html$span,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('num')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text(
													A2(
														$elm$core$Maybe$withDefault,
														'0',
														A2(
															$elm$core$Maybe$map,
															A2($elm$core$Basics$composeR, $author$project$Domain$Catches$total, $author$project$Main$int),
															$elm$core$List$head(
																$elm$core$List$reverse(weeks)))) + '匹')
												]))
										])),
									A2(
									$author$project$View$Charts$sparkline,
									{R: '#c0392b', dq: 30, ep: '1週間の駆除', d0: 200},
									A2($elm$core$List$map, $author$project$Domain$Catches$total, weeks))
								])),
						_Utils_ap(
							rates,
							$elm$core$List$isEmpty(rates) ? _List_Nil : _List_fromArray(
								[
									A2(
									$elm$html$Html$p,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('hint')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('同じ手間で捕れる数は、池のザリガニが減るほど少なくなります。水温や、技・罠の改良でも変わります。残っている数は数えられないので、実際の駆除でもこれを目安にします。')
										]))
								]))))),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$h3,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text('🐟 在来の生きもの')
							])),
						A2(_native, 0, '#2a6f97'),
						A2(_native, 1, '#2a6f97'),
						A2(_native, 2, '#2a6f97'),
						A2(_native, 3, '#2a6f97'),
						A2(_native, 4, '#2a6f97'),
						A2(_native, 5, '#2a6f97'),
						A2(_native, 6, '#2a6f97')
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$h3,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text('🌿 水辺')
							])),
						A4(
						series,
						'水草の被度',
						'#3f8f3a',
						function (s) {
							return s.gz * 100;
						},
						$author$project$Main$int(
							$author$project$Domain$World$plantCover(w) * 100) + '%'),
						A4(
						series,
						'透明度',
						'#4a90b8',
						function ($) {
							return $.iQ;
						},
						$author$project$Main$int(
							$author$project$Domain$World$transparency(w)) + 'cm'),
						A4(
						series,
						'コイ',
						'#b26a1e',
						function (s) {
							return s.ed;
						},
						$elm$core$String$fromInt(w.ed))
					]))
			]));
};
var $author$project$Main$ReadStory = function (a) {
	return {$: 15, a: a};
};
var $author$project$Main$logView = function (model) {
	var entry = function (e) {
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('log-entry'),
					$elm$html$Html$Events$onClick(
					$author$project$Main$ReadStory(e.ax))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('log-date')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(e.hq)
						])),
					$elm$html$Html$text(
					$author$project$Domain$Story$icon(e.ax) + (' ' + $author$project$Domain$Story$title(e.ax)))
				]));
	};
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel log')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('📜 できごと（押すと解説を読めます）')
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('log-entries')
					]),
				A2($elm$core$List$map, entry, model.b_))
			]));
};
var $elm$html$Html$nav = _VirtualDom_node('nav');
var $author$project$Main$Leaving = {$: 2};
var $author$project$Domain$Management$SetTrap = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$toolIcon = function (tool) {
	switch (tool) {
		case 0:
			return '✋';
		case 1:
			return '🥅';
		default:
			return '⛏️';
	}
};
var $author$project$Domain$Management$handIcon = function (hand) {
	return $author$project$Domain$Management$toolIcon(
		$author$project$Domain$Management$handTool(hand));
};
var $author$project$Domain$Management$handLabel = function (hand) {
	return $author$project$Domain$Management$methodLabel(
		$author$project$Domain$Management$Catch(
			$author$project$Domain$Management$handTool(hand)));
};
var $author$project$View$PondScene$legend = function () {
	var item = F2(
		function (color, name) {
			return A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('unit')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('swatch'),
								A2($elm$html$Html$Attributes$style, 'background', color)
							]),
						_List_Nil),
						$elm$html$Html$text(name)
					]));
		});
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('units'),
				$elm$html$Html$Attributes$title('池の中の模型の数は、おおよその多さを表します')
			]),
		_List_fromArray(
			[
				A2(item, '#c62828', '成体（M・L）'),
				A2(item, '#ff9a78', '稚ザリ・S'),
				A2(item, '#2e1f12', '巣穴')
			]));
}();
var $author$project$Domain$Management$methodDescription = function (method) {
	switch (method.$) {
		case 0:
			switch (method.a) {
				case 0:
					var _v1 = method.a;
					return '岸近くの浅瀬で、石や落ち葉の下に隠れたザリガニを手で捕まえる。深い所には届かない。';
				case 1:
					var _v2 = method.a;
					return '網で浅場〜中深の水草ぎわをすくう。稚ザリもまとめて捕れる。';
				default:
					var _v3 = method.a;
					return '岸の泥や浅場を掘って、巣穴にこもったザリガニを捕まえる。冬ごもりの個体や、巣穴にいる抱卵メスは罠にも網にもほとんど入らないので、最後の数匹を減らすのに役立つ。巣穴（池の絵の黒い点）がある、水深60cm未満の浅い所でしか使えない。手間がかかるので、使うと準備中になる。';
			}
		case 2:
			return '地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わる。水温が低い時期は釣れない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。';
		case 1:
			if (!method.a) {
				var _v4 = method.a;
				return '餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。中身の回収と餌の入れ替えは、協力者が毎日すませてくれる。置いたらドラッグで動かせる。現実の罠は、餌が日ごとに効かなくなり、いっぱいになるとそれ以上入らないので、こまめな引き上げが欠かせない。';
			} else {
				var _v5 = method.a;
				return '罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、大量に捕れる。現実には、週1回の引き上げで済むのも長所。成体がよく入り、成体が減ると小さな個体も入るようになる。実物の使用には都道府県の特別採捕許可が必要。';
			}
		default:
			return '秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。';
	}
};
var $author$project$Main$belongingsPanel = function (w) {
	var hand = $author$project$Domain$World$hand(w);
	var crew = w.ao;
	var isEmpty = function (method) {
		var _v1 = $author$project$Domain$Management$usage(method);
		if (_v1.$ === 1) {
			var charged = _v1.a;
			return !A2($author$project$Domain$Management$chargeOf, charged, crew).aU;
		} else {
			return false;
		}
	};
	var usageView = F2(
		function (method, extra) {
			var _v0 = $author$project$Domain$Management$usage(method);
			if (_v0.$ === 1) {
				var charged = _v0.a;
				var maxStock = $author$project$Domain$Management$chargeSpec(charged).cJ;
				var c = A2($author$project$Domain$Management$chargeOf, charged, crew);
				return A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('charge')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('pips')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									_Utils_ap(
										A2($elm$core$String$repeat, c.aU, '●'),
										A2($elm$core$String$repeat, maxStock - c.aU, '○')))
								])),
							(_Utils_cmp(c.aU, maxStock) < 0) ? A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('bar charge-bar')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('fill'),
											A2(
											$elm$html$Html$Attributes$style,
											'width',
											$author$project$Main$pct(c.b5))
										]),
									_List_Nil)
								])) : $elm$html$Html$text('')
						]));
			} else {
				return A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tool-cost')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(extra)
						]));
			}
		});
	var chip = F4(
		function (icon, name, method, extra) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$classList(
						_List_fromArray(
							[
								_Utils_Tuple2('tool', true),
								_Utils_Tuple2('chip', true),
								_Utils_Tuple2(
								'empty',
								isEmpty(method))
							])),
						$elm$html$Html$Attributes$title(
						$author$project$Domain$Management$methodDescription(method))
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('tool-icon')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(icon)
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('tool-name')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(name)
							])),
						A2(usageView, method, extra)
					]));
		});
	var handChip = A4(
		chip,
		$author$project$Domain$Management$handIcon(hand),
		$author$project$Domain$Management$handLabel(hand),
		$author$project$Domain$Management$Catch(
			$author$project$Domain$Management$handTool(hand)),
		'クリックで探る');
	var spadeChip = A2($author$project$Domain$World$knows, 4, w) ? A4(
		chip,
		'⛏️',
		'シャベル',
		$author$project$Domain$Management$Catch(2),
		'') : $elm$html$Html$text('');
	var trapChip = (!$author$project$Domain$WaterDict$size(w.iR)) ? $elm$html$Html$text('') : A4(
		chip,
		'🪤',
		'罠 ' + ($elm$core$String$fromInt(
			$author$project$Domain$WaterDict$size(w.iR)) + '個'),
		$author$project$Domain$Management$SetTrap(0),
		(A2($author$project$Domain$World$trapsPlaced, 1, w) > 0) ? ('うち2部屋 ' + $elm$core$String$fromInt(
			A2($author$project$Domain$World$trapsPlaced, 1, w))) : 'ドラッグで動かす');
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel belongings')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('🎒 持ち物と協力者')
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('tools')
					]),
				_List_fromArray(
					[handChip, spadeChip, trapChip])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('crew')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'👥 協力者 ' + ($elm$core$String$fromInt(crew.fg) + '人（「仲間」の枝のスキルで増える）'))
					])),
				$author$project$View$PondScene$legend
			]));
};
var $author$project$Main$clarityText = function (cm) {
	return (cm < 30) ? '泥色' : ((cm < 60) ? '濁っている' : ((cm < 100) ? 'やや澄んでいる' : '底まで見える'));
};
var $author$project$Domain$Catches$icon = function (means) {
	switch (means) {
		case 0:
			return '✋';
		case 1:
			return '🥅';
		case 2:
			return '👥';
		case 3:
			return '⛏️';
		case 4:
			return '🪤';
		case 5:
			return '🎣';
		default:
			return '🚰';
	}
};
var $elm$core$Maybe$map2 = F3(
	function (func, ma, mb) {
		if (ma.$ === 1) {
			return $elm$core$Maybe$Nothing;
		} else {
			var a = ma.a;
			if (mb.$ === 1) {
				return $elm$core$Maybe$Nothing;
			} else {
				var b = mb.a;
				return $elm$core$Maybe$Just(
					A2(func, a, b));
			}
		}
	});
var $author$project$Main$conditionPanel = function (w) {
	var total = $author$project$Domain$Catches$sumRows(
		$author$project$Domain$Catches$table(w.da));
	var temperature = $author$project$Domain$World$waterTemperature(w);
	var rate = F3(
		function (means, unit, n) {
			return $author$project$Domain$Catches$icon(means) + (' ' + ($author$project$Domain$Catches$label(means) + (unit + ('あたり ' + ($author$project$Domain$Catches$decimal(n) + '匹')))));
		});
	var rates = function () {
		var _v1 = $author$project$Domain$World$weeklyCatches(w);
		if (_v1.b) {
			var lastWeek = _v1.a;
			return A2(
				$elm$core$List$filterMap,
				function (means) {
					return A3(
						$elm$core$Maybe$map2,
						rate(means),
						$author$project$Domain$Catches$effortLabel(means),
						A2($author$project$Domain$Catches$perEffort, means, lastWeek));
				},
				$author$project$Domain$Catches$allMeans);
		} else {
			return _List_Nil;
		}
	}();
	var act = $author$project$Domain$Crayfish$activity(temperature);
	var activityText = (act > 0.8) ? '活発' : ((act > 0.3) ? 'やや鈍い' : 'ほぼ休眠');
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel status')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('💧 いまの池')
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stat'),
						$elm$html$Html$Attributes$title('表層水温。ザリガニの活性を左右します')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🌡️ 水温 ' + ($elm$core$String$fromInt(
							$elm$core$Basics$round(temperature)) + ('℃（ザリガニは' + (activityText + '）'))))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stat'),
						$elm$html$Html$Attributes$title('水の透明度。ザリガニやコイが泥をかき回すと濁り、水草が戻ると澄みます。濁ると光が届かず水草が育ちにくくなります')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🌊 ' + ($author$project$Domain$Water$label(w.fh) + ('・水は' + $author$project$Main$clarityText(
							$author$project$Domain$World$transparency(w)))))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stat')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🦞 これまでの駆除 ' + ($elm$core$String$fromInt(total.ci) + '匹')),
						(total.cr > 0) ? A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('catch-breakdown')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'（うち抱卵メス ' + ($elm$core$String$fromInt(total.cr) + '匹）'))
							])) : $elm$html$Html$text('')
					])),
				function () {
				var _v0 = $author$project$Domain$World$estimate(w);
				if (!_v0.$) {
					var remaining = _v0.a;
					return A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('stat'),
								$elm$html$Html$Attributes$title('駆除の記録から推定した数です。週に1回更新します')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'📊 残りの推定 約' + ($author$project$Main$approx(
									$author$project$Domain$Crayfish$total(remaining)) + '匹')),
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('catch-breakdown')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										'稚ザリ ' + ($author$project$Main$approx(
											A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Juvenile, remaining)) + ('・S ' + ($author$project$Main$approx(
											A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Subadult, remaining)) + ('・M ' + ($author$project$Main$approx(
											A2($author$project$Domain$Crayfish$adultsOf, 0, remaining)) + ('・L ' + ($author$project$Main$approx(
											A2($author$project$Domain$Crayfish$adultsOf, 1, remaining)) + ('（うち抱卵メス ' + ($author$project$Main$approx(
											$author$project$Domain$Crayfish$brooding(remaining)) + '）'))))))))))
									]))
							]));
				} else {
					return $elm$html$Html$text('');
				}
			}(),
				$elm$core$List$isEmpty(rates) ? $elm$html$Html$text('') : A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('stat'),
						$elm$html$Html$Attributes$title('同じ手間で捕れた数（CPUE）。実際の駆除でも、ザリガニが減ったかどうかの目安に使われます')
					]),
				A2(
					$elm$core$List$cons,
					$elm$html$Html$text('🔎 先週、同じ手間で捕れた数'),
					A2(
						$elm$core$List$map,
						function (t) {
							return A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('catch-breakdown')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(t)
									]));
						},
						rates)))
			]));
};
var $elm$json$Json$Encode$bool = _Json_wrap;
var $elm$html$Html$Attributes$boolProperty = F2(
	function (key, bool) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$bool(bool));
	});
var $elm$html$Html$Attributes$disabled = $elm$html$Html$Attributes$boolProperty('disabled');
var $author$project$Main$goalsPanel = function (w) {
	var heading = function () {
		var _v2 = $author$project$Domain$Progress$aim(w.k);
		if (!_v2) {
			return '生態系回復の目標';
		} else {
			return '根絶の目標';
		}
	}();
	var goals = $author$project$Domain$World$goals(w);
	var goalRow = function (g) {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$classList(
					_List_fromArray(
						[
							_Utils_Tuple2('goal', true),
							_Utils_Tuple2(
							'met',
							_Utils_cmp(g.df, g.dZ) > -1)
						]))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('row')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$span,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text(
									_Utils_ap(
										(_Utils_cmp(g.df, g.dZ) > -1) ? '✅ ' : '⬜ ',
										g.ep))
								])),
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('num')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$author$project$Main$int(g.df) + (' / ' + ($author$project$Main$int(g.dZ) + g.fd)))
								]))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('bar')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('fill'),
									A2(
									$elm$html$Html$Attributes$style,
									'width',
									$author$project$Main$pct(g.df / g.dZ))
								]),
							_List_Nil)
						]))
				]));
	};
	var _v0 = function () {
		var _v1 = $author$project$Domain$Progress$aim(w.k);
		if (!_v1) {
			return _Utils_Tuple2(
				A2($elm$core$List$map, goalRow, goals),
				'すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア');
		} else {
			return _Utils_Tuple2(
				_List_fromArray(
					[
						goalRow(
						{
							df: $author$project$Domain$World$eradicated(w) ? $author$project$Domain$Progress$quietDays : w.aQ.hs,
							ep: '1匹も捕れない日が続く',
							dZ: $author$project$Domain$Progress$quietDays,
							fd: '日'
						})
					]),
				'この日数に届いたら、みんなで一斉に調べます。見つからなければ根絶です。ザリガニが動く季節に、探るか罠を置いた日だけを数えます');
		}
	}();
	var rows = _v0.a;
	var hint = _v0.b;
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('🏁 ' + heading)
					])),
				A2($elm$html$Html$div, _List_Nil, rows),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('hint')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(hint)
					]))
			]));
};
var $author$project$Domain$World$reportSoFar = function (w) {
	return A2($author$project$Domain$World$reportFor, w.hq, w);
};
var $author$project$Main$reportTab = F2(
	function (ago, w) {
		var turn = F3(
			function (label, symbol, target) {
				return A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('season-turn'),
							A2($elm$html$Html$Attributes$attribute, 'aria-label', label),
							$elm$html$Html$Attributes$disabled(
							(target < 0) || (_Utils_cmp(
								target,
								$elm$core$List$length(w.b6)) > 0)),
							$elm$html$Html$Events$onClick(
							$author$project$Main$Open(
								$author$project$Main$Menu(
									$author$project$Main$ReportTab(target))))
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(symbol)
						]));
			});
		var past = $elm$core$List$head(
			A2($elm$core$List$drop, ago - 1, w.b6));
		var heading = function (title) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('season-pick')
					]),
				_List_fromArray(
					[
						A3(turn, '前の季節', '◀', ago + 1),
						A2(
						$elm$html$Html$h2,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(title)
							])),
						A3(turn, '次の季節', '▶', ago - 1)
					]));
		};
		var _v0 = _Utils_Tuple2(ago, past);
		if (!_v0.a) {
			var r = $author$project$Domain$World$reportSoFar(w);
			return A2(
				$elm$html$Html$div,
				_List_Nil,
				_List_fromArray(
					[
						heading(
						$author$project$Domain$Report$icon(r) + (' ' + ($elm$core$String$fromInt(r.hd) + ('年目 ' + ($author$project$Domain$Calendar$seasonLabel(r.dS) + '（途中）'))))),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('more')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('panel')
									]),
								_List_fromArray(
									[
										$author$project$Main$reportTable(r)
									])),
								$author$project$Main$goalsPanel(w),
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('stack')
									]),
								_List_fromArray(
									[
										$author$project$Main$conditionPanel(w),
										$author$project$Main$belongingsPanel(w)
									]))
							])),
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('dialog-buttons')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('secondary-button'),
										$elm$html$Html$Events$onClick(
										$author$project$Main$Open($author$project$Main$Leaving))
									]),
								_List_fromArray(
									[
										$elm$html$Html$text('池を選びなおす')
									]))
							]))
					]));
		} else {
			if (!_v0.b.$) {
				var r = _v0.b.a;
				return A2(
					$elm$html$Html$div,
					_List_Nil,
					_List_fromArray(
						[
							heading(
							$author$project$Domain$Report$icon(r) + (' ' + $author$project$Domain$Report$title(r))),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('panel past-report')
								]),
							A2(
								$elm$core$List$cons,
								$author$project$Main$reportTable(r),
								_Utils_ap(
									A2(
										$elm$core$List$map,
										function (t) {
											return A2(
												$elm$html$Html$p,
												_List_Nil,
												_List_fromArray(
													[
														$elm$html$Html$text(t)
													]));
										},
										$author$project$Domain$Report$changes(r)),
									$author$project$Main$reportTroubles(r))))
						]));
			} else {
				return $elm$html$Html$text('');
			}
		}
	});
var $author$project$View$SkillTree$across = function (x) {
	return A2(
		$elm$html$Html$Attributes$style,
		'grid-column',
		$elm$core$String$fromInt(
			$elm$core$Basics$round(2 * x) + 1) + ' / span 2');
};
var $author$project$View$SkillTree$branchClass = function (b) {
	switch (b) {
		case 0:
			return 'branch-search';
		case 1:
			return 'branch-traps';
		case 2:
			return 'branch-people';
		default:
			return 'branch-restore';
	}
};
var $author$project$View$SkillTree$branchLabel = function (b) {
	switch (b) {
		case 0:
			return '技';
		case 1:
			return '罠';
		case 2:
			return '仲間';
		default:
			return '水辺';
	}
};
var $author$project$Domain$Skill$branch = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fu;
	});
var $author$project$Domain$Skill$place = function (skill) {
	switch (skill) {
		case 0:
			return 0;
		case 4:
			return 1;
		case 5:
			return 2.5;
		case 6:
			return 2;
		case 9:
			return 3;
		case 12:
			return 4;
		case 14:
			return 5;
		case 16:
			return 5;
		case 18:
			return 6;
		default:
			return A2(
				$elm$core$Maybe$withDefault,
				0,
				A2(
					$elm$core$Maybe$map,
					$author$project$Domain$Skill$place,
					$author$project$Domain$Skill$parent(skill)));
	}
};
var $author$project$Domain$Skill$column = F2(
	function (site, skill) {
		var _v0 = _Utils_Tuple2(
			site,
			$author$project$Domain$Skill$branch(skill));
		if (_v0.a === 1) {
			if (_v0.b === 1) {
				var _v1 = _v0.a;
				var _v2 = _v0.b;
				return $author$project$Domain$Skill$place(skill) + 1.5;
			} else {
				var _v3 = _v0.a;
				return $author$project$Domain$Skill$place(skill) + 2;
			}
		} else {
			var _v4 = _v0.a;
			return $author$project$Domain$Skill$place(skill);
		}
	});
var $author$project$View$SkillTree$middle = F2(
	function (site, b) {
		var tops = A2(
			$elm$core$List$map,
			$author$project$Domain$Skill$column(site),
			A2(
				$elm$core$List$filter,
				function (s) {
					return _Utils_eq(
						$author$project$Domain$Skill$branch(s),
						b) && _Utils_eq(
						$author$project$Domain$Skill$parent(s),
						$elm$core$Maybe$Nothing);
				},
				$author$project$Domain$Skill$all(site)));
		return $elm$core$List$sum(tops) / A2(
			$elm$core$Basics$max,
			1,
			$elm$core$List$length(tops));
	});
var $author$project$View$SkillTree$branchName = F2(
	function (site, b) {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					'branch-name ' + $author$project$View$SkillTree$branchClass(b)),
					$author$project$View$SkillTree$across(
					A2($author$project$View$SkillTree$middle, site, b))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$View$SkillTree$branchLabel(b))
						]))
				]));
	});
var $author$project$Domain$Skill$branches = function (site) {
	return A2(
		$elm$core$List$filter,
		function (b) {
			return A2(
				$elm$core$List$any,
				function (s) {
					return _Utils_eq(
						$author$project$Domain$Skill$branch(s),
						b);
				},
				$author$project$Domain$Skill$all(site));
		},
		_List_fromArray(
			[0, 1, 2, 3]));
};
var $author$project$Domain$Skill$Build = 1;
var $author$project$Domain$Skill$Hold = 0;
var $author$project$Domain$Skill$Release = 2;
var $author$project$Domain$Skill$deed = function (skill) {
	switch (skill) {
		case 12:
			return $elm$core$Maybe$Just(0);
		case 16:
			return $elm$core$Maybe$Just(1);
		case 17:
			return $elm$core$Maybe$Just(1);
		default:
			return ($author$project$Domain$Skill$carp(skill) > 0) ? $elm$core$Maybe$Just(2) : $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$Skill$description = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fF;
	});
var $author$project$Domain$Skill$evidence = function (skill) {
	switch (skill) {
		case 16:
			return $elm$core$Maybe$Just('オランダの湖の実験では、囲って植えた水草は育ち、囲っただけの所は6週間たっても芽生えませんでした。');
		case 17:
			return $elm$core$Maybe$Just('環境省の手引きに、池の隣の容器をトンボ類が使った例があります。どれだけ増えるかは分かっていません。');
		case 14:
			return $elm$core$Maybe$Just('捕るほど、同じ手間で捕れる数が減ることを使う「除去法」です。水温などの条件がそろわないと、実際の推定は大きく外れることもあります。');
		default:
			return $elm$core$Maybe$Nothing;
	}
};
var $author$project$View$SkillTree$detail = F2(
	function (config, w) {
		var _v0 = config.iB;
		if (_v0.$ === 1) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('tree-detail')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$p,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								'気になるスキルを押すと、説明が出ます。どの枝から伸ばしてもかまいません。' + (($elm$core$List$length(
									$author$project$Domain$Skill$branches(w.k)) < 4) ? '罠の増設や改良、仲間と水辺の枝は、次の池で選べるようになります。' : ''))
							]))
					]));
		} else {
			var skill = _v0.a;
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class(
						'tree-detail ' + $author$project$View$SkillTree$branchClass(
							$author$project$Domain$Skill$branch(skill)))
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('tree-detail-text')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('tree-detail-name')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Domain$Skill$icon(skill) + (' ' + $author$project$Domain$Skill$label(skill)))
									])),
								A2(
								$elm$html$Html$p,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(
										$author$project$Domain$Skill$description(skill))
									])),
								function () {
								var _v1 = $author$project$Domain$Skill$evidence(skill);
								if (!_v1.$) {
									var why = _v1.a;
									return A2(
										$elm$html$Html$p,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('tree-evidence')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('📖 ' + why)
											]));
								} else {
									return $elm$html$Html$text('');
								}
							}()
							])),
						function () {
						var _v2 = A2($author$project$Domain$World$learnable, skill, w);
						if (!_v2.$) {
							return A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('start'),
										$elm$html$Html$Events$onClick(
										config.ik(skill))
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$elm$core$String$fromInt(
											$author$project$Domain$Skill$cost(skill)) + ('ポイントで' + function () {
											var _v3 = $author$project$Domain$Skill$deed(skill);
											if (!_v3.$) {
												switch (_v3.a) {
													case 0:
														var _v4 = _v3.a;
														return '開く';
													case 1:
														var _v5 = _v3.a;
														return '作る';
													default:
														var _v6 = _v3.a;
														return '放す';
												}
											} else {
												return '習得';
											}
										}()))
									]));
						} else {
							var reason = _v2.a;
							return A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('start'),
										$elm$html$Html$Attributes$disabled(true)
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										function () {
											if (!reason.$) {
												var _v8 = $author$project$Domain$Skill$deed(skill);
												if (!_v8.$) {
													switch (_v8.a) {
														case 0:
															var _v9 = _v8.a;
															return '開催ずみ・' + ($elm$core$String$fromInt(
																$elm$core$Basics$round(
																	$author$project$Domain$Crayfish$total(
																		A2($author$project$Domain$Catches$got, 5, w.da)))) + '匹');
														case 1:
															var _v10 = _v8.a;
															return '作りました';
														default:
															var _v11 = _v8.a;
															return '池のコイ ' + ($elm$core$String$fromInt(w.ed) + '匹');
													}
												} else {
													return '習得ずみ';
												}
											} else {
												return $author$project$Domain$Management$refusalText(reason);
											}
										}())
									]));
						}
					}()
					]));
		}
	});
var $author$project$Domain$Skill$columns = 7;
var $author$project$Domain$Skill$tier = function (skill) {
	var _v0 = $author$project$Domain$Skill$parent(skill);
	if (!_v0.$) {
		var p = _v0.a;
		return 1 + $author$project$Domain$Skill$tier(p);
	} else {
		return 0;
	}
};
var $author$project$Domain$Skill$rows = 1 + A2(
	$elm$core$Maybe$withDefault,
	0,
	$elm$core$List$maximum(
		A2(
			$elm$core$List$map,
			$author$project$Domain$Skill$tier,
			$author$project$Domain$Skill$all(0))));
var $author$project$View$SkillTree$Closed = 3;
var $author$project$View$SkillTree$Learned = 0;
var $author$project$View$SkillTree$Ready = 1;
var $author$project$View$SkillTree$Saving = 2;
var $author$project$View$SkillTree$stateOf = F2(
	function (w, skill) {
		var _v0 = A2($author$project$Domain$World$learnable, skill, w);
		if (!_v0.$) {
			return 1;
		} else {
			switch (_v0.a.$) {
				case 0:
					var _v1 = _v0.a;
					return 0;
				case 3:
					return 2;
				case 2:
					return 3;
				default:
					return 2;
			}
		}
	});
var $author$project$View$SkillTree$edges = function (w) {
	var line = F3(
		function (_v2, _v3, cls) {
			var x1 = _v2.a;
			var y1 = _v2.b;
			var x2 = _v3.a;
			var y2 = _v3.b;
			return A2(
				$elm$svg$Svg$line,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$x1(
						$elm$core$String$fromFloat(x1)),
						$elm$svg$Svg$Attributes$y1(
						$elm$core$String$fromFloat(y1)),
						$elm$svg$Svg$Attributes$x2(
						$elm$core$String$fromFloat(x2)),
						$elm$svg$Svg$Attributes$y2(
						$elm$core$String$fromFloat(y2)),
						$elm$svg$Svg$Attributes$class(cls)
					]),
				_List_Nil);
		});
	var edge = function (skill) {
		var x = A2($author$project$Domain$Skill$column, w.k, skill) + 0.5;
		var t = $author$project$Domain$Skill$tier(skill);
		var cls = _Utils_ap(
			$author$project$View$SkillTree$branchClass(
				$author$project$Domain$Skill$branch(skill)),
			function () {
				var _v1 = A2($author$project$View$SkillTree$stateOf, w, skill);
				switch (_v1) {
					case 0:
						return ' edge learned';
					case 3:
						return ' edge';
					default:
						return ' edge open';
				}
			}());
		var _v0 = $author$project$Domain$Skill$parent(skill);
		if (_v0.$ === 1) {
			return A3(
				line,
				_Utils_Tuple2($author$project$Domain$Skill$columns / 2, 0.2),
				_Utils_Tuple2(x, 1.4),
				cls);
		} else {
			var p = _v0.a;
			return A3(
				line,
				_Utils_Tuple2(
					A2($author$project$Domain$Skill$column, w.k, p) + 0.5,
					t + 0.4),
				_Utils_Tuple2(x, t + 1.4),
				cls);
		}
	};
	return A2(
		$elm$svg$Svg$svg,
		_List_fromArray(
			[
				$elm$svg$Svg$Attributes$class('tree-edges'),
				$elm$svg$Svg$Attributes$viewBox(
				'0 0 ' + ($elm$core$String$fromInt($author$project$Domain$Skill$columns) + (' ' + $elm$core$String$fromInt($author$project$Domain$Skill$rows + 1)))),
				$elm$svg$Svg$Attributes$preserveAspectRatio('none')
			]),
		A2(
			$elm$core$List$map,
			edge,
			$author$project$Domain$Skill$all(w.k)));
};
var $author$project$View$SkillTree$nodeView = F3(
	function (config, w, skill) {
		var state = A2($author$project$View$SkillTree$stateOf, w, skill);
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$classList(
					_List_fromArray(
						[
							_Utils_Tuple2('node', true),
							_Utils_Tuple2('learned', !state),
							_Utils_Tuple2('ready', state === 1),
							_Utils_Tuple2('saving', state === 2),
							_Utils_Tuple2('closed', state === 3),
							_Utils_Tuple2(
							$author$project$View$SkillTree$branchClass(
								$author$project$Domain$Skill$branch(skill)),
							true),
							_Utils_Tuple2(
							'selected',
							_Utils_eq(
								config.iB,
								$elm$core$Maybe$Just(skill)))
						])),
					$author$project$View$SkillTree$across(
					A2($author$project$Domain$Skill$column, w.k, skill)),
					A2(
					$elm$html$Html$Attributes$style,
					'grid-row',
					$elm$core$String$fromInt(
						$author$project$Domain$Skill$tier(skill) + 2)),
					A2(
					$elm$html$Html$Attributes$attribute,
					'aria-label',
					$author$project$Domain$Skill$label(skill)),
					$elm$html$Html$Events$onClick(
					config.$9(skill))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('node-icon')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$Domain$Skill$icon(skill))
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('node-cost')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							function () {
								if (!state) {
									return '✓';
								} else {
									return $elm$core$String$fromInt(
										$author$project$Domain$Skill$cost(skill));
								}
							}())
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('node-name')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$Domain$Skill$label(skill))
						]))
				]));
	});
var $author$project$View$SkillTree$view = F2(
	function (config, w) {
		var site = w.k;
		var left = $author$project$Domain$World$pointsLeft(w);
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('tree')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tree-head')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('tree-points')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('のこり '),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('num')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											$elm$core$String$fromInt(left))
										])),
									$elm$html$Html$text(' ポイント')
								])),
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('hint')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									'次の1ポイントまで、あと' + ($elm$core$String$fromInt(
										$author$project$Domain$World$nextPoint(w).iz) + '匹'))
								]))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tree-map')
						]),
					A2(
						$elm$core$List$cons,
						$author$project$View$SkillTree$edges(w),
						A2(
							$elm$core$List$cons,
							A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('tree-root')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('node-icon')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('🏞️')
											]))
									])),
							_Utils_ap(
								A2(
									$elm$core$List$map,
									$author$project$View$SkillTree$branchName(site),
									$author$project$Domain$Skill$branches(site)),
								A2(
									$elm$core$List$map,
									A2($author$project$View$SkillTree$nodeView, config, w),
									$author$project$Domain$Skill$all(site)))))),
					A2($author$project$View$SkillTree$detail, config, w)
				]));
	});
var $author$project$Main$menuView = function (model) {
	var _v0 = model.aP;
	switch (_v0.$) {
		case 0:
			return $elm$html$Html$text('');
		case 2:
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('overlay')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('dialog plan')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$h2,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('🏞️ 池を選びなおしますか？')
									])),
								A2(
								$elm$html$Html$p,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('始めの画面に戻ります。この池の進み具合は残りません。')
									])),
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('dialog-buttons')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('start'),
												$elm$html$Html$Events$onClick(
												$author$project$Main$Open($author$project$Main$NoPanel))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('この池を続ける')
											])),
										A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Events$onClick($author$project$Main$ChooseAgain)
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('池を選びなおす')
											]))
									]))
							]))
					]));
		default:
			var tab = _v0.a;
			var tabButton = F4(
				function (icon, label, current, target) {
					return A2(
						$elm$html$Html$button,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$classList(
								_List_fromArray(
									[
										_Utils_Tuple2('tab', true),
										_Utils_Tuple2('current', current)
									])),
								A2(
								$elm$html$Html$Attributes$attribute,
								'aria-current',
								current ? 'page' : 'false'),
								$elm$html$Html$Events$onClick(
								$author$project$Main$Open(
									$author$project$Main$Menu(target)))
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('tab-icon')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(icon)
									])),
								A2(
								$elm$html$Html$span,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text(label)
									]))
							]));
				});
			var _v1 = function () {
				switch (tab.$) {
					case 0:
						return _Utils_Tuple2(true, false);
					case 1:
						return _Utils_Tuple2(false, true);
					default:
						return _Utils_Tuple2(false, false);
				}
			}();
			var isReport = _v1.a;
			var isSkill = _v1.b;
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('overlay')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('dialog menu'),
								A2($elm$html$Html$Attributes$attribute, 'role', 'dialog'),
								A2($elm$html$Html$Attributes$attribute, 'aria-label', 'ポーズメニュー')
							]),
						_List_fromArray(
							[
								A2(
								$elm$html$Html$div,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('menu-head')
									]),
								_List_fromArray(
									[
										A2(
										$elm$html$Html$nav,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('tabs')
											]),
										_List_fromArray(
											[
												A4(
												tabButton,
												'📋',
												'レポート',
												isReport,
												$author$project$Main$ReportTab(0)),
												A4(
												tabButton,
												'🌳',
												'スキル',
												isSkill,
												$author$project$Main$SkillTab($elm$core$Maybe$Nothing)),
												A4(
												tabButton,
												'📈',
												'グラフ',
												_Utils_eq(tab, $author$project$Main$ChartTab),
												$author$project$Main$ChartTab),
												A4(
												tabButton,
												'📜',
												'できごと',
												_Utils_eq(tab, $author$project$Main$EventTab),
												$author$project$Main$EventTab)
											])),
										A2(
										$elm$html$Html$button,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('start menu-close'),
												A2($elm$html$Html$Attributes$attribute, 'aria-label', '池にもどる'),
												$elm$html$Html$Events$onClick(
												$author$project$Main$Open($author$project$Main$NoPanel))
											]),
										_List_fromArray(
											[
												$elm$html$Html$text('▶'),
												A2(
												$elm$html$Html$span,
												_List_fromArray(
													[
														$elm$html$Html$Attributes$class('menu-close-word')
													]),
												_List_fromArray(
													[
														$elm$html$Html$text(' 池にもどる')
													]))
											]))
									])),
								function () {
								switch (tab.$) {
									case 0:
										var ago = tab.a;
										return A2($author$project$Main$reportTab, ago, model.h);
									case 1:
										var selected = tab.a;
										return A2(
											$author$project$View$SkillTree$view,
											{
												ik: $author$project$Main$LearnSkill,
												$9: A2(
													$elm$core$Basics$composeR,
													$elm$core$Maybe$Just,
													A2(
														$elm$core$Basics$composeR,
														$author$project$Main$SkillTab,
														A2($elm$core$Basics$composeR, $author$project$Main$Menu, $author$project$Main$Open))),
												iB: selected
											},
											model.h);
									case 2:
										return $author$project$Main$chartsPanel(model.h);
									default:
										return $author$project$Main$logView(model);
								}
							}()
							]))
					]));
	}
};
var $author$project$Domain$Story$headline = function (story) {
	switch (story.$) {
		case 11:
			var r = story.a;
			return '池干しで' + ($elm$core$String$fromInt(r.da) + ('匹を駆除' + (r.fO ? '。巣穴に潜ったザリガニは残る' : '')));
		case 7:
			return '残っていたメスが稚ザリを放った';
		case 9:
			return 'ザリガニがめっきり減った。罠以外の方法も使おう';
		case 2:
			return 'ポイントが貯まった。スキルを選ぼう';
		case 14:
			return '釣ったザリガニを別の場所へ放すのは法律で禁止';
		case 13:
			return 'コイを放流。稚ザリのほか、在来の虫や貝も食べる';
		case 23:
			return '一斉に調べたら、まだ残っていた。駆除を続けよう';
		case 16:
			return '水が濁り、水草が育ちにくい';
		case 5:
			return '繁殖期：メスが巣穴で卵を抱えている';
		default:
			return $author$project$Domain$Story$title(story);
	}
};
var $author$project$Domain$Story$isMinor = function (story) {
	switch (story.$) {
		case 21:
			return true;
		case 10:
			return true;
		default:
			return false;
	}
};
var $elm$virtual_dom$VirtualDom$keyedNode = function (tag) {
	return _VirtualDom_keyedNode(
		_VirtualDom_noScript(tag));
};
var $elm$html$Html$Keyed$node = $elm$virtual_dom$VirtualDom$keyedNode;
var $elm$core$List$partition = F2(
	function (pred, list) {
		var step = F2(
			function (x, _v0) {
				var trues = _v0.a;
				var falses = _v0.b;
				return pred(x) ? _Utils_Tuple2(
					A2($elm$core$List$cons, x, trues),
					falses) : _Utils_Tuple2(
					trues,
					A2($elm$core$List$cons, x, falses));
			});
		return A3(
			$elm$core$List$foldr,
			step,
			_Utils_Tuple2(_List_Nil, _List_Nil),
			list);
	});
var $author$project$Main$newsView = function (model) {
	var recent = function (e) {
		return (($author$project$Domain$Calendar$daysElapsed(model.h.hq) - e.a0) < 8) && (!$author$project$Domain$Story$stopsTime(e.ax));
	};
	var item = function (e) {
		return _Utils_Tuple2(
			_Utils_ap(
				$elm$core$String$fromInt(e.a0),
				$author$project$Domain$Story$title(e.ax)),
			A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pill news'),
						$elm$html$Html$Attributes$title('押すと解説を読めます（読んでいる間は時間が止まります）'),
						$elm$html$Html$Events$onClick(
						$author$project$Main$ReadStory(e.ax))
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Domain$Story$icon(e.ax))
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('news-text')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Domain$Story$headline(e.ax))
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('news-more')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('›')
							]))
					])));
	};
	var _v0 = A2(
		$elm$core$List$partition,
		A2(
			$elm$core$Basics$composeR,
			function ($) {
				return $.ax;
			},
			$author$project$Domain$Story$isMinor),
		A2($elm$core$List$filter, recent, model.b_));
	var minor = _v0.a;
	var main_ = _v0.b;
	return A3(
		$elm$html$Html$Keyed$node,
		'div',
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('news-list'),
				A2($elm$html$Html$Attributes$attribute, 'role', 'status')
			]),
		A2(
			$elm$core$List$map,
			item,
			A2(
				$elm$core$List$take,
				3,
				_Utils_ap(main_, minor))));
};
var $author$project$Domain$Command$DecideKaibori = function (a) {
	return {$: 4, a: a};
};
var $author$project$Main$Issue = function (a) {
	return {$: 13, a: a};
};
var $author$project$Main$planView = function (model) {
	var _v0 = _Utils_Tuple2(model.h.bp, model.S);
	if ((!_v0.a.$) && (!_v0.b.b)) {
		var _v1 = _v0.a.a;
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('overlay')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('dialog plan')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$h2,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('🚰 この冬、池干しをしますか？')
								])),
							A2(
							$elm$html$Html$p,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('10月中旬になり、田んぼに水を使わない時期が来ました。' + ('池干し（かいぼり）は、もともとはため池の底にたまった泥を出して、貯められる水の量を保つための管理作業です。ふだんより多くの人手が要ります。' + '池の水を抜いて干すと、浅場のザリガニは干上がり、残った水たまりでまとめて捕れます。コイも回収されます。'))
								])),
							A2(
							$elm$html$Html$p,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('ただし巣穴に潜った個体は残ります。その間、罠は協力者が引き上げておき、満水に戻ったら元の場所に置き直します。池干しは1シーズンに1回だけで、見送ると次の秋まで待つことになります。')
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('dialog-buttons')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('start'),
											$elm$html$Html$Events$onClick(
											$author$project$Main$Issue(
												$author$project$Domain$Command$DecideKaibori(true)))
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('池干しをする（すぐ水を抜き始める）')
										])),
									A2(
									$elm$html$Html$button,
									_List_fromArray(
										[
											$elm$html$Html$Events$onClick(
											$author$project$Main$Issue(
												$author$project$Domain$Command$DecideKaibori(false)))
										]),
									_List_fromArray(
										[
											$elm$html$Html$text('今年は見送る')
										]))
								]))
						]))
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$CancelDrag = {$: 8};
var $author$project$Main$HoverCell = function (a) {
	return {$: 4, a: a};
};
var $author$project$Main$TouchEndAt = F2(
	function (a, b) {
		return {$: 12, a: a, b: b};
	});
var $author$project$Main$TouchMoveTo = F2(
	function (a, b) {
		return {$: 11, a: a, b: b};
	});
var $author$project$Main$TouchStartCell = function (a) {
	return {$: 9, a: a};
};
var $author$project$View$Scene$Water$Body = 0;
var $author$project$View$Scene$Water$Leaves = 1;
var $author$project$View$Scene$Water$Petals = 0;
var $author$project$View$Scene$Water$Skin = 1;
var $author$project$View$Scene$Water$Snow = 2;
var $elm_explorations$webgl$WebGL$Internal$Alpha = function (a) {
	return {$: 0, a: a};
};
var $elm_explorations$webgl$WebGL$alpha = $elm_explorations$webgl$WebGL$Internal$Alpha;
var $elm_explorations$webgl$WebGL$Internal$Antialias = {$: 3};
var $elm_explorations$webgl$WebGL$antialias = $elm_explorations$webgl$WebGL$Internal$Antialias;
var $avh4$elm_color$Color$RgbaSpace = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $avh4$elm_color$Color$black = A4($avh4$elm_color$Color$RgbaSpace, 0 / 255, 0 / 255, 0 / 255, 1.0);
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Constant = function (a) {
	return {$: 0, a: a};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$UnlitMaterial = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$UseMeshUvs = 0;
var $avh4$elm_color$Color$toRgba = function (_v0) {
	var r = _v0.a;
	var g = _v0.b;
	var b = _v0.c;
	var a = _v0.d;
	return {bu: a, ea: b, ek: g, eX: r};
};
var $elm_explorations$linear_algebra$Math$Vector4$vec4 = _MJS_v4;
var $ianmackenzie$elm_3d_scene$Scene3d$Material$toVec4 = function (givenColor) {
	var _v0 = $avh4$elm_color$Color$toRgba(givenColor);
	var red = _v0.eX;
	var green = _v0.ek;
	var blue = _v0.ea;
	var alpha = _v0.bu;
	return A4($elm_explorations$linear_algebra$Math$Vector4$vec4, red, green, blue, alpha);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Material$color = function (givenColor) {
	return A2(
		$ianmackenzie$elm_3d_scene$Scene3d$Types$UnlitMaterial,
		0,
		$ianmackenzie$elm_3d_scene$Scene3d$Types$Constant(
			$ianmackenzie$elm_3d_scene$Scene3d$Material$toVec4(givenColor)));
};
var $ianmackenzie$elm_geometry$Geometry$Types$Triangle3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Triangle3d$from = F3(
	function (p1, p2, p3) {
		return _Utils_Tuple3(p1, p2, p3);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Entity = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        attribute mediump vec2 uv;\n        attribute highp vec4 tangent;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        vec4 getWorldTangent(vec4 modelTangent, vec4 modelScale, mat4 modelMatrix) {\n            return vec4((modelMatrix * vec4(safeNormalize(modelScale.xyz * modelTangent.xyz), 0.0)).xyz, modelScale.w * modelTangent.w);\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n            interpolatedUv = uv;\n            interpolatedTangent = getWorldTangent(tangent, modelScale, modelMatrix);\n        }\n    ',
	attributes: {normal: '$8', position: 'iv', tangent: 'g$', uv: 'iU'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $elm_explorations$webgl$WebGL$Internal$enableOption = F2(
	function (ctx, option) {
		switch (option.$) {
			case 0:
				return A2(_WebGL_enableAlpha, ctx, option);
			case 1:
				return A2(_WebGL_enableDepth, ctx, option);
			case 2:
				return A2(_WebGL_enableStencil, ctx, option);
			case 3:
				return A2(_WebGL_enableAntialias, ctx, option);
			case 4:
				return A2(_WebGL_enableClearColor, ctx, option);
			default:
				return A2(_WebGL_enablePreserveDrawingBuffer, ctx, option);
		}
	});
var $elm_explorations$webgl$WebGL$Internal$enableSetting = F2(
	function (cache, setting) {
		switch (setting.$) {
			case 0:
				return A2(_WebGL_enableBlend, cache, setting);
			case 1:
				return A2(_WebGL_enableDepthTest, cache, setting);
			case 2:
				return A2(_WebGL_enableStencilTest, cache, setting);
			case 3:
				return A2(_WebGL_enableScissor, cache, setting);
			case 4:
				return A2(_WebGL_enableColorMask, cache, setting);
			case 5:
				return A2(_WebGL_enableCullFace, cache, setting);
			case 6:
				return A2(_WebGL_enablePolygonOffset, cache, setting);
			case 7:
				return A2(_WebGL_enableSampleCoverage, cache, setting);
			default:
				return _WebGL_enableSampleAlphaToCoverage(cache);
		}
	});
var $elm_explorations$webgl$WebGL$entityWith = _WebGL_entity;
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianTextureFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform mediump sampler2D materialColorTexture;\n        uniform lowp vec4 constantMaterialColor;\n        uniform mediump sampler2D ambientOcclusionTexture;\n        uniform lowp vec2 constantAmbientOcclusion;\n        uniform mediump sampler2D normalMapTexture;\n        uniform lowp float normalMapType;\n        uniform highp mat4 viewMatrix;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        vec3 getLocalNormal(sampler2D normalMap, float normalMapType, vec2 uv) {\n            if (normalMapType == 0.0) {\n                return vec3(0.0, 0.0, 1.0);\n            } else {\n                vec3 rgb = texture2D(normalMap, uv).rgb;\n                float x = 2.0 * (rgb.r - 0.5);\n                float y = 2.0 * (rgb.g - 0.5) * normalMapType;\n                float z = 2.0 * (rgb.b - 0.5);\n                return normalize(vec3(x, y, z));\n            }\n        }\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getMappedNormal(vec3 normal, vec4 tangent, vec3 localNormal) {\n            vec3 bitangent = cross(normal, tangent.xyz) * tangent.w;\n            return normalize(localNormal.x * tangent.xyz + localNormal.y * bitangent + localNormal.z * normal);\n        }\n        \n        float getFloatValue(sampler2D texture, vec2 uv, vec2 constantValue) {\n            if (constantValue.y == 1.0) {\n                return constantValue.x;\n            } else {\n                vec4 textureColor = texture2D(texture, uv);\n                return dot(textureColor, vec4(0.2126, 0.7152, 0.0722, 0.0));\n            }\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 lambertianLight(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                vec3 upDirection = xyz_type.xyz;\n                vec3 aboveLuminance = rgb_parameter.rgb;\n                vec3 belowLuminance = rgb_parameter.a * aboveLuminance;\n                vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, upDirection, surfaceNormal);\n                return luminance * materialColor * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(\n                xyz_type,\n                rgb_parameter,\n                surfacePosition,\n                directionToLight,\n                normalIlluminance\n            );\n        \n            float dotNL = positiveDotProduct(directionToLight, surfaceNormal);\n            return (normalIlluminance * dotNL) * (materialColor / kPi);\n        }\n        \n        vec3 lambertianLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            vec3 litColor1 = enabledLights[0] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[0], lights12[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[2], lights12[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[0], lights34[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[2], lights34[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[0], lights56[1]);\n            vec3 litColor6 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[2], lights56[3]);\n            vec3 litColor7 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[0], lights78[1]);\n            vec3 litColor8 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[2], lights78[3]);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float inverseGamma(float u) {\n            if (u <= 0.04045) {\n                return clamp(u / 12.92, 0.0, 1.0);\n            } else {\n                return clamp(pow((u + 0.055) / 1.055, 2.4), 0.0, 1.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 fromSrgb(vec4 srgbColor) {\n            float invAlpha = inverseAlpha(srgbColor.a);\n            return vec4(\n                inverseGamma(srgbColor.r * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.g * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.b * invAlpha) * srgbColor.a,\n                srgbColor.a\n            );\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            vec3 localNormal = getLocalNormal(normalMapTexture, normalMapType, interpolatedUv);\n            float normalSign = getNormalSign();\n            vec3 originalNormal = normalize(interpolatedNormal) * normalSign;\n            vec3 normalDirection = getMappedNormal(originalNormal, interpolatedTangent, localNormal);\n            float ambientOcclusion = getFloatValue(ambientOcclusionTexture, interpolatedUv, constantAmbientOcclusion);\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n            float useConstantColor = float(sign(constantMaterialColor.a));  // 1.0 for color, 0.0 for texture\n            vec4 materialColor = fromSrgb(texture2D(materialColorTexture, interpolatedUv)) * (1.0 - useConstantColor) + constantMaterialColor * useConstantColor;\n        \n            vec3 linearColor = lambertianLighting(\n                interpolatedPosition,\n                normalDirection,\n                materialColor.rgb,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, materialColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusionTexture: '_', constantAmbientOcclusion: 'aa', constantMaterialColor: 'bC', enabledLights: 'v', lights12: 'cH', lights34: 'dw', lights56: 'dx', lights78: 'dy', materialColorTexture: 'b$', normalMapTexture: 'af', normalMapType: 'ag', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$TransparentMeshNode = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyNode = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$emptyMeshNode = F2(
	function (_v0, _v1) {
		return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyNode;
	});
var $elm_explorations$linear_algebra$Math$Vector4$getW = _MJS_v4getW;
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode = function (color) {
	var alpha = $elm_explorations$linear_algebra$Math$Vector4$getW(color);
	return (alpha === 1) ? $ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode : ((!alpha) ? $ianmackenzie$elm_3d_scene$Scene3d$Entity$emptyMeshNode : $ianmackenzie$elm_3d_scene$Scene3d$Types$TransparentMeshNode);
};
var $elm_explorations$webgl$WebGL$Settings$FaceMode = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Settings$back = 1029;
var $elm_explorations$webgl$WebGL$Internal$CullFace = function (a) {
	return {$: 5, a: a};
};
var $elm_explorations$webgl$WebGL$Settings$cullFace = function (_v0) {
	var faceMode = _v0;
	return $elm_explorations$webgl$WebGL$Internal$CullFace(faceMode);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting = $elm_explorations$webgl$WebGL$Settings$cullFace($elm_explorations$webgl$WebGL$Settings$back);
var $elm_explorations$webgl$WebGL$Settings$front = 1028;
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting = $elm_explorations$webgl$WebGL$Settings$cullFace($elm_explorations$webgl$WebGL$Settings$front);
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings = F3(
	function (isRightHanded, backFaceSetting, settings) {
		if (backFaceSetting === 1) {
			return isRightHanded ? A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, settings) : A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, settings);
		} else {
			return settings;
		}
	});
var $elm_explorations$linear_algebra$Math$Vector4$toRecord = _MJS_v4toRecord;
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor = function (color) {
	var _v0 = $elm_explorations$linear_algebra$Math$Vector4$toRecord(color);
	var x = _v0.cm;
	var y = _v0.cn;
	var z = _v0.Z;
	var w = _v0.d0;
	return A4($elm_explorations$linear_algebra$Math$Vector4$vec4, x * w, y * w, z * w, w);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4 = A4($elm_explorations$linear_algebra$Math$Vector4$vec4, 0, 0, 0, 0);
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$bumpyLambertianMesh = F8(
	function (useTextureOrColor, ambientOcclusionData, constantAmbientOcclusion, normalMapData, normalMapType, bounds, webGLMesh, backFaceSetting) {
		if (!useTextureOrColor.$) {
			var materialColorData = useTextureOrColor.a;
			return A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v1, settings) {
						var lights = _v1.a;
						var enabledLights = _v1.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianTextureFragment,
							webGLMesh,
							{_: ambientOcclusionData, aa: constantAmbientOcclusion, bC: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, v: enabledLights, cH: lights.cH, dw: lights.dw, dx: lights.dx, dy: lights.dy, b$: materialColorData, b: modelMatrix, c: modelScale, af: normalMapData, ag: normalMapType, d: projectionMatrix, e: sceneProperties, f: viewMatrix});
					}));
		} else {
			var constantMaterialColor = useTextureOrColor.a;
			var dummyTexture = useTextureOrColor.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
				constantMaterialColor,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v2, settings) {
						var lights = _v2.a;
						var enabledLights = _v2.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianTextureFragment,
							webGLMesh,
							{
								_: ambientOcclusionData,
								aa: constantAmbientOcclusion,
								bC: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantMaterialColor),
								v: enabledLights,
								cH: lights.cH,
								dw: lights.dw,
								dx: lights.dx,
								dy: lights.dy,
								b$: dummyTexture,
								b: modelMatrix,
								c: modelScale,
								af: normalMapData,
								ag: normalMapType,
								d: projectionMatrix,
								e: sceneProperties,
								f: viewMatrix
							});
					}));
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform mediump sampler2D baseColorTexture;\n        uniform lowp vec4 constantBaseColor;\n        uniform mediump sampler2D roughnessTexture;\n        uniform lowp vec2 constantRoughness;\n        uniform mediump sampler2D metallicTexture;\n        uniform lowp vec2 constantMetallic;\n        uniform mediump sampler2D ambientOcclusionTexture;\n        uniform lowp vec2 constantAmbientOcclusion;\n        uniform mediump sampler2D normalMapTexture;\n        uniform lowp float normalMapType;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const mediump float kMediumpFloatMax = 65504.0;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getFloatValue(sampler2D texture, vec2 uv, vec2 constantValue) {\n            if (constantValue.y == 1.0) {\n                return constantValue.x;\n            } else {\n                vec4 textureColor = texture2D(texture, uv);\n                return dot(textureColor, vec4(0.2126, 0.7152, 0.0722, 0.0));\n            }\n        }\n        \n        vec3 getLocalNormal(sampler2D normalMap, float normalMapType, vec2 uv) {\n            if (normalMapType == 0.0) {\n                return vec3(0.0, 0.0, 1.0);\n            } else {\n                vec3 rgb = texture2D(normalMap, uv).rgb;\n                float x = 2.0 * (rgb.r - 0.5);\n                float y = 2.0 * (rgb.g - 0.5) * normalMapType;\n                float z = 2.0 * (rgb.b - 0.5);\n                return normalize(vec3(x, y, z));\n            }\n        }\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getMappedNormal(vec3 normal, vec4 tangent, vec3 localNormal) {\n            vec3 bitangent = cross(normal, tangent.xyz) * tangent.w;\n            return normalize(localNormal.x * tangent.xyz + localNormal.y * bitangent + localNormal.z * normal);\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        // Adapted from https://google.github.io/filament/Filament.md.html#materialsystem/specularbrdf/normaldistributionfunction(speculard)\n        float specularD(float alpha, float dotNH, vec3 normalDirection, vec3 halfDirection) {\n            vec3 crossNH = cross(normalDirection, halfDirection);\n            float a = dotNH * alpha;\n            float k = alpha / (dot(crossNH, crossNH) + a * a);\n            float d = k * k * (1.0 / kPi);\n            return min(d, kMediumpFloatMax);\n        }\n        \n        float safeQuotient(float numerator, float denominator) {\n            if (denominator == 0.0) {\n                return 0.0;\n            } else {\n                return numerator / denominator;\n            }\n        }\n        \n        float g1(float dotNV, float alphaSquared) {\n            return safeQuotient(2.0 * dotNV, dotNV + sqrt(alphaSquared + (1.0 - alphaSquared) * dotNV * dotNV));\n        }\n        \n        float specularG(float dotNL, float dotNV, float alphaSquared) {\n            return g1(dotNV, alphaSquared) * g1(dotNL, alphaSquared);\n        }\n        \n        vec3 fresnelColor(vec3 specularBaseColor, float dotVH) {\n            vec3 one = vec3(1.0, 1.0, 1.0);\n            float scale = exp2((-5.55473 * dotVH - 6.98316) * dotVH);\n            return specularBaseColor + (one - specularBaseColor) * scale;\n        }\n        \n        vec3 brdf(vec3 normalDirection, vec3 directionToCamera, vec3 directionToLight, float alpha, float dotNV, float dotNL, vec3 specularBaseColor, vec3 normalIlluminance) {\n            vec3 halfDirection = normalize(directionToCamera + directionToLight);\n            float dotVH = positiveDotProduct(directionToCamera, halfDirection);\n            float dotNH = positiveDotProduct(normalDirection, halfDirection);\n            float dotNHSquared = dotNH * dotNH;\n        \n            float d = specularD(alpha, dotNH, normalDirection, halfDirection);\n            float g = specularG(dotNL, dotNV, alpha * alpha);\n            vec3 f = fresnelColor(specularBaseColor, dotVH);\n            return safeQuotient(d * g, 4.0 * dotNL * dotNV) * f;\n        }\n        \n        vec3 sampleFacetNormal(vec3 vH, vec3 vT1, vec3 vT2, float s, float alpha) {\n            float t2 = (1.0 - s);\n            vec3 vNh = t2 * vT2 + sqrt(max(0.0, 1.0 - t2 * t2)) * vH;\n            return normalize(vec3(alpha * vNh.x, alpha * vNh.y, max(0.0, vNh.z)));\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 softLightingSpecularSample(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localViewDirection,\n            vec3 localLightDirection,\n            vec3 localHalfDirection,\n            float alphaSquared,\n            vec3 specularBaseColor\n        ) {\n            vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, localUpDirection, localLightDirection);\n            float dotVH = positiveDotProduct(localViewDirection, localHalfDirection);\n            float dotNL = localLightDirection.z;\n            return luminance * (fresnelColor(specularBaseColor, dotVH) * g1(dotNL, alphaSquared));\n        }\n        \n        vec3 softLighting(\n            vec3 normalDirection,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            vec3 directionToCamera,\n            vec3 viewY,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float alphaSquared = alpha * alpha;\n            vec3 upDirection = xyz_type.xyz;\n            vec3 luminanceAbove = rgb_parameter.rgb;\n            vec3 luminanceBelow = rgb_parameter.a * luminanceAbove;\n            vec3 crossProduct = cross(normalDirection, directionToCamera);\n            float crossMagnitude = length(crossProduct);\n            vec3 xDirection = vec3(0.0, 0.0, 0.0);\n            vec3 yDirection = vec3(0.0, 0.0, 0.0);\n            if (crossMagnitude > 1.0e-6) {\n                yDirection = (1.0 / crossMagnitude) * crossProduct;\n                xDirection = cross(yDirection, normalDirection);\n            } else {\n                vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n                xDirection = normalize(cross(viewY, normalDirection));\n                yDirection = cross(normalDirection, xDirection);\n            }\n            float localViewX = dot(directionToCamera, xDirection);\n            float localViewZ = dot(directionToCamera, normalDirection);\n            vec3 localViewDirection = vec3(localViewX, 0, localViewZ);\n            float localUpX = dot(upDirection, xDirection);\n            float localUpY = dot(upDirection, yDirection);\n            float localUpZ = dot(upDirection, normalDirection);\n            vec3 localUpDirection = vec3(localUpX, localUpY, localUpZ);\n        \n            vec3 vH = normalize(vec3(alpha * localViewX, 0.0, localViewZ));\n            vec3 vT1 = vec3(0.0, 1.0, 0.0);\n            vec3 vT2 = cross(vH, vT1);\n            float s = 0.5 * (1.0 + vH.z);\n        \n            vec3 localHalfDirection = sampleFacetNormal(vH, vT1, vT2, s, alpha);\n            vec3 localLightDirection = vec3(0.0, 0.0, 0.0);\n        \n            localLightDirection = -reflect(localViewDirection, localHalfDirection);\n            vec3 specular = softLightingSpecularSample(luminanceAbove, luminanceBelow, localUpDirection, localViewDirection, localLightDirection, localHalfDirection, alphaSquared, specularBaseColor);\n        \n            localLightDirection = vec3(0.000000, 0.000000, 1.000000);\n            vec3 diffuse = softLightingLuminance(luminanceAbove, luminanceBelow, localUpDirection, localLightDirection) * localLightDirection.z;\n        \n            return specular + diffuse * diffuseBaseColor;\n        }\n        \n        vec3 physicalLight(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            vec3 normalDirection,\n            vec3 directionToCamera,\n            vec3 viewY,\n            float dotNV,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            float ambientOcclusion\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                return softLighting(normalDirection, diffuseBaseColor, specularBaseColor, alpha, directionToCamera, viewY, xyz_type, rgb_parameter) * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(xyz_type, rgb_parameter, surfacePosition, directionToLight, normalIlluminance);\n        \n            float dotNL = positiveDotProduct(normalDirection, directionToLight);\n            vec3 specularColor = brdf(normalDirection, directionToCamera, directionToLight, alpha, dotNV, dotNL, specularBaseColor, normalIlluminance);\n            return (normalIlluminance * dotNL) * ((diffuseBaseColor / kPi) + specularColor);\n        }\n        \n        vec3 physicalLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 baseColor,\n            vec3 directionToCamera,\n            mat4 viewMatrix,\n            float roughness,\n            float metallic,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            float dotNV = positiveDotProduct(surfaceNormal, directionToCamera);\n            float alpha = roughness * roughness;\n            float nonmetallic = 1.0 - metallic;\n            vec3 diffuseBaseColor = nonmetallic * 0.96 * baseColor;\n            vec3 specularBaseColor = nonmetallic * 0.04 * vec3(1.0, 1.0, 1.0) + metallic * baseColor;\n            vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n        \n            vec3 litColor1 = enabledLights[0] == 1.0 ? physicalLight(lights12[0], lights12[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? physicalLight(lights12[2], lights12[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? physicalLight(lights34[0], lights34[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? physicalLight(lights34[2], lights34[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = physicalLight(lights56[0], lights56[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor6 = physicalLight(lights56[2], lights56[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor7 = physicalLight(lights78[0], lights78[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor8 = physicalLight(lights78[2], lights78[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float inverseGamma(float u) {\n            if (u <= 0.04045) {\n                return clamp(u / 12.92, 0.0, 1.0);\n            } else {\n                return clamp(pow((u + 0.055) / 1.055, 2.4), 0.0, 1.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 fromSrgb(vec4 srgbColor) {\n            float invAlpha = inverseAlpha(srgbColor.a);\n            return vec4(\n                inverseGamma(srgbColor.r * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.g * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.b * invAlpha) * srgbColor.a,\n                srgbColor.a\n            );\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            float useConstantColor = float(sign(constantBaseColor.a));  // 1.0 for color, 0.0 for texture\n            vec4 baseColor = fromSrgb(texture2D(baseColorTexture, interpolatedUv)) * (1.0 - useConstantColor) + constantBaseColor * useConstantColor;\n        \n            float roughness = getFloatValue(roughnessTexture, interpolatedUv, constantRoughness);\n            float metallic = getFloatValue(metallicTexture, interpolatedUv, constantMetallic);\n            float ambientOcclusion = getFloatValue(ambientOcclusionTexture, interpolatedUv, constantAmbientOcclusion);\n        \n            vec3 localNormal = getLocalNormal(normalMapTexture, normalMapType, interpolatedUv);\n            float normalSign = getNormalSign();\n            vec3 originalNormal = normalize(interpolatedNormal) * normalSign;\n            vec3 normalDirection = getMappedNormal(originalNormal, interpolatedTangent, localNormal);\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = physicalLighting(\n                interpolatedPosition,\n                normalDirection,\n                baseColor.rgb,\n                directionToCamera,\n                viewMatrix,\n                roughness,\n                metallic,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, baseColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusionTexture: '_', baseColorTexture: 'bx', constantAmbientOcclusion: 'aa', constantBaseColor: 'bA', constantMetallic: 'bD', constantRoughness: 'bE', enabledLights: 'v', lights12: 'cH', lights34: 'dw', lights56: 'dx', lights78: 'dy', metallicTexture: 'b0', normalMapTexture: 'af', normalMapType: 'ag', roughnessTexture: 'b9', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$bumpyPhysicalMesh = function (useTextureOrColor) {
	return function (roughnessData) {
		return function (constantRoughness) {
			return function (metallicData) {
				return function (constantMetallic) {
					return function (ambientOcclusionData) {
						return function (constantAmbientOcclusion) {
							return function (normalMapData) {
								return function (normalMapType) {
									return function (bounds) {
										return function (webGLMesh) {
											return function (backFaceSetting) {
												if (!useTextureOrColor.$) {
													var baseColorData = useTextureOrColor.a;
													return A2(
														$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
														bounds,
														F8(
															function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v1, settings) {
																var lights = _v1.a;
																var enabledLights = _v1.b;
																return A5(
																	$elm_explorations$webgl$WebGL$entityWith,
																	A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
																	$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex,
																	$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment,
																	webGLMesh,
																	{_: ambientOcclusionData, bx: baseColorData, aa: constantAmbientOcclusion, bA: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, bD: constantMetallic, bE: constantRoughness, v: enabledLights, cH: lights.cH, dw: lights.dw, dx: lights.dx, dy: lights.dy, b0: metallicData, b: modelMatrix, c: modelScale, af: normalMapData, ag: normalMapType, d: projectionMatrix, b9: roughnessData, e: sceneProperties, f: viewMatrix});
															}));
												} else {
													var constantBaseColor = useTextureOrColor.a;
													var dummyTexture = useTextureOrColor.b;
													return A3(
														$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
														constantBaseColor,
														bounds,
														F8(
															function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v2, settings) {
																var lights = _v2.a;
																var enabledLights = _v2.b;
																return A5(
																	$elm_explorations$webgl$WebGL$entityWith,
																	A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
																	$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex,
																	$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment,
																	webGLMesh,
																	{
																		_: ambientOcclusionData,
																		bx: dummyTexture,
																		aa: constantAmbientOcclusion,
																		bA: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantBaseColor),
																		bD: constantMetallic,
																		bE: constantRoughness,
																		v: enabledLights,
																		cH: lights.cH,
																		dw: lights.dw,
																		dx: lights.dx,
																		dy: lights.dy,
																		b0: metallicData,
																		b: modelMatrix,
																		c: modelScale,
																		af: normalMapData,
																		ag: normalMapType,
																		d: projectionMatrix,
																		b9: roughnessData,
																		e: sceneProperties,
																		f: viewMatrix
																	});
															}));
												}
											};
										};
									};
								};
							};
						};
					};
				};
			};
		};
	};
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$colorTextureFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump sampler2D colorTexture;\n        \n        varying mediump vec2 interpolatedUv;\n        \n        void main () {\n            gl_FragColor = texture2D(colorTexture, interpolatedUv);\n        }\n    ',
	attributes: {},
	uniforms: {colorTexture: 'dc'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$unlitVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute mediump vec2 uv;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying mediump vec2 interpolatedUv;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main() {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedUv = uv;\n        }\n    ',
	attributes: {position: 'iv', uv: 'iU'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$colorTextureMesh = F4(
	function (data, bounds, webGLMesh, backFaceSetting) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$unlitVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$colorTextureFragment,
						webGLMesh,
						{dc: data, b: modelMatrix, c: modelScale, d: projectionMatrix, e: sceneProperties, f: viewMatrix});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$constantFragment = {
	src: '\n        precision lowp float;\n        \n        uniform lowp vec4 constantColor;\n        \n        void main () {\n            gl_FragColor = constantColor;\n        }\n    ',
	attributes: {},
	uniforms: {constantColor: 'bB'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$plainVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n        }\n    ',
	attributes: {position: 'iv'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh = F4(
	function (color, bounds, webGLMesh, backFaceSetting) {
		return A3(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
			color,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$plainVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$constantFragment,
						webGLMesh,
						{
							bB: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							b: modelMatrix,
							c: modelScale,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$PointNode = F2(
	function (a, b) {
		return {$: 4, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$constantPointFragment = {
	src: '\n        precision lowp float;\n        \n        uniform lowp vec4 constantColor;\n        uniform lowp float pointRadius;\n        uniform highp mat4 sceneProperties;\n        \n        float pointAlpha(float pointRadius, vec2 pointCoord) {\n            float pointSize = 2.0 * pointRadius;\n            float x = (pointSize + 2.0) * (pointCoord.s - 0.5);\n            float y = (pointSize + 2.0) * (pointCoord.t - 0.5);\n            float r = sqrt(x * x + y * y);\n            float innerRadius = pointRadius;\n            float outerRadius = pointRadius + 1.0;\n            if (r > outerRadius) {\n                return 0.0;\n            } else if (r > innerRadius) {\n                return outerRadius - r;\n            } else {\n                return 1.0;\n            }\n        }\n        \n        void main () {\n            float supersampling = sceneProperties[3][0];\n            float alpha = pointAlpha(pointRadius * supersampling, gl_PointCoord);\n            gl_FragColor = constantColor * alpha;\n        }\n    ',
	attributes: {},
	uniforms: {constantColor: 'bB', pointRadius: 'dK', sceneProperties: 'e'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$pointVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform lowp float pointRadius;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            float supersampling = sceneProperties[3][0];\n            gl_PointSize = 2.0 * pointRadius * supersampling + 2.0;\n        }\n    ',
	attributes: {position: 'iv'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', pointRadius: 'dK', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$constantPointMesh = F4(
	function (color, radius, bounds, webGLMesh) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$PointNode,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						settings,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$pointVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$constantPointFragment,
						webGLMesh,
						{
							bB: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							b: modelMatrix,
							c: modelScale,
							dK: radius,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissiveFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump vec4 emissiveColor;\n        uniform highp mat4 sceneProperties;\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main () {\n            gl_FragColor = toSrgb(emissiveColor, sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {emissiveColor: 'bK', sceneProperties: 'e'}
};
var $ianmackenzie$elm_units$Luminance$inNits = function (_v0) {
	var numNits = _v0;
	return numNits;
};
var $elm_explorations$linear_algebra$Math$Vector4$scale = _MJS_v4scale;
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh = F5(
	function (color, backlight, bounds, webGLMesh, backFaceSetting) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$plainVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissiveFragment,
						webGLMesh,
						{
							bK: A2(
								$elm_explorations$linear_algebra$Math$Vector4$scale,
								$ianmackenzie$elm_units$Luminance$inNits(backlight),
								color),
							b: modelMatrix,
							c: modelScale,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissivePointFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump vec4 emissiveColor;\n        uniform lowp float pointRadius;\n        uniform highp mat4 sceneProperties;\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        float pointAlpha(float pointRadius, vec2 pointCoord) {\n            float pointSize = 2.0 * pointRadius;\n            float x = (pointSize + 2.0) * (pointCoord.s - 0.5);\n            float y = (pointSize + 2.0) * (pointCoord.t - 0.5);\n            float r = sqrt(x * x + y * y);\n            float innerRadius = pointRadius;\n            float outerRadius = pointRadius + 1.0;\n            if (r > outerRadius) {\n                return 0.0;\n            } else if (r > innerRadius) {\n                return outerRadius - r;\n            } else {\n                return 1.0;\n            }\n        }\n        \n        void main () {\n            vec4 color = toSrgb(emissiveColor, sceneProperties);\n            float supersampling = sceneProperties[3][0];\n            float alpha = pointAlpha(pointRadius * supersampling, gl_PointCoord);\n            gl_FragColor = color * alpha;\n        }\n    ',
	attributes: {},
	uniforms: {emissiveColor: 'bK', pointRadius: 'dK', sceneProperties: 'e'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$emissivePointMesh = F5(
	function (color, backlight, radius, bounds, webGLMesh) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$PointNode,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						settings,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$pointVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissivePointFragment,
						webGLMesh,
						{
							bK: A2(
								$elm_explorations$linear_algebra$Math$Vector4$scale,
								$ianmackenzie$elm_units$Luminance$inNits(backlight),
								color),
							b: modelMatrix,
							c: modelScale,
							dK: radius,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty = $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyNode;
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform lowp vec4 materialColor;\n        uniform lowp float ambientOcclusion;\n        uniform highp mat4 viewMatrix;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 lambertianLight(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                vec3 upDirection = xyz_type.xyz;\n                vec3 aboveLuminance = rgb_parameter.rgb;\n                vec3 belowLuminance = rgb_parameter.a * aboveLuminance;\n                vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, upDirection, surfaceNormal);\n                return luminance * materialColor * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(\n                xyz_type,\n                rgb_parameter,\n                surfacePosition,\n                directionToLight,\n                normalIlluminance\n            );\n        \n            float dotNL = positiveDotProduct(directionToLight, surfaceNormal);\n            return (normalIlluminance * dotNL) * (materialColor / kPi);\n        }\n        \n        vec3 lambertianLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            vec3 litColor1 = enabledLights[0] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[0], lights12[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[2], lights12[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[0], lights34[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[2], lights34[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[0], lights56[1]);\n            vec3 litColor6 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[2], lights56[3]);\n            vec3 litColor7 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[0], lights78[1]);\n            vec3 litColor8 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[2], lights78[3]);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            vec3 normalDirection = normalize(interpolatedNormal) * getNormalSign();\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = lambertianLighting(\n                interpolatedPosition,\n                normalDirection,\n                materialColor.rgb,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, materialColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusion: 'bv', enabledLights: 'v', lights12: 'cH', lights34: 'dw', lights56: 'dx', lights78: 'dy', materialColor: 'eC', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$uniformVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n        }\n    ',
	attributes: {normal: '$8', position: 'iv'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$lambertianMesh = F5(
	function (color, ambientOcclusion, bounds, webGLMesh, backFaceSetting) {
		return A3(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
			color,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v0, settings) {
					var lights = _v0.a;
					var enabledLights = _v0.b;
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$uniformVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianFragment,
						webGLMesh,
						{
							bv: ambientOcclusion,
							v: enabledLights,
							cH: lights.cH,
							dw: lights.dw,
							dx: lights.dx,
							dy: lights.dy,
							eC: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							b: modelMatrix,
							c: modelScale,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform lowp vec4 baseColor;\n        uniform lowp float roughness;\n        uniform lowp float metallic;\n        uniform lowp float ambientOcclusion;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const mediump float kMediumpFloatMax = 65504.0;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        // Adapted from https://google.github.io/filament/Filament.md.html#materialsystem/specularbrdf/normaldistributionfunction(speculard)\n        float specularD(float alpha, float dotNH, vec3 normalDirection, vec3 halfDirection) {\n            vec3 crossNH = cross(normalDirection, halfDirection);\n            float a = dotNH * alpha;\n            float k = alpha / (dot(crossNH, crossNH) + a * a);\n            float d = k * k * (1.0 / kPi);\n            return min(d, kMediumpFloatMax);\n        }\n        \n        float safeQuotient(float numerator, float denominator) {\n            if (denominator == 0.0) {\n                return 0.0;\n            } else {\n                return numerator / denominator;\n            }\n        }\n        \n        float g1(float dotNV, float alphaSquared) {\n            return safeQuotient(2.0 * dotNV, dotNV + sqrt(alphaSquared + (1.0 - alphaSquared) * dotNV * dotNV));\n        }\n        \n        float specularG(float dotNL, float dotNV, float alphaSquared) {\n            return g1(dotNV, alphaSquared) * g1(dotNL, alphaSquared);\n        }\n        \n        vec3 fresnelColor(vec3 specularBaseColor, float dotVH) {\n            vec3 one = vec3(1.0, 1.0, 1.0);\n            float scale = exp2((-5.55473 * dotVH - 6.98316) * dotVH);\n            return specularBaseColor + (one - specularBaseColor) * scale;\n        }\n        \n        vec3 brdf(vec3 normalDirection, vec3 directionToCamera, vec3 directionToLight, float alpha, float dotNV, float dotNL, vec3 specularBaseColor, vec3 normalIlluminance) {\n            vec3 halfDirection = normalize(directionToCamera + directionToLight);\n            float dotVH = positiveDotProduct(directionToCamera, halfDirection);\n            float dotNH = positiveDotProduct(normalDirection, halfDirection);\n            float dotNHSquared = dotNH * dotNH;\n        \n            float d = specularD(alpha, dotNH, normalDirection, halfDirection);\n            float g = specularG(dotNL, dotNV, alpha * alpha);\n            vec3 f = fresnelColor(specularBaseColor, dotVH);\n            return safeQuotient(d * g, 4.0 * dotNL * dotNV) * f;\n        }\n        \n        vec3 sampleFacetNormal(vec3 vH, vec3 vT1, vec3 vT2, float s, float alpha) {\n            float t2 = (1.0 - s);\n            vec3 vNh = t2 * vT2 + sqrt(max(0.0, 1.0 - t2 * t2)) * vH;\n            return normalize(vec3(alpha * vNh.x, alpha * vNh.y, max(0.0, vNh.z)));\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 softLightingSpecularSample(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localViewDirection,\n            vec3 localLightDirection,\n            vec3 localHalfDirection,\n            float alphaSquared,\n            vec3 specularBaseColor\n        ) {\n            vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, localUpDirection, localLightDirection);\n            float dotVH = positiveDotProduct(localViewDirection, localHalfDirection);\n            float dotNL = localLightDirection.z;\n            return luminance * (fresnelColor(specularBaseColor, dotVH) * g1(dotNL, alphaSquared));\n        }\n        \n        vec3 softLighting(\n            vec3 normalDirection,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            vec3 directionToCamera,\n            vec3 viewY,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float alphaSquared = alpha * alpha;\n            vec3 upDirection = xyz_type.xyz;\n            vec3 luminanceAbove = rgb_parameter.rgb;\n            vec3 luminanceBelow = rgb_parameter.a * luminanceAbove;\n            vec3 crossProduct = cross(normalDirection, directionToCamera);\n            float crossMagnitude = length(crossProduct);\n            vec3 xDirection = vec3(0.0, 0.0, 0.0);\n            vec3 yDirection = vec3(0.0, 0.0, 0.0);\n            if (crossMagnitude > 1.0e-6) {\n                yDirection = (1.0 / crossMagnitude) * crossProduct;\n                xDirection = cross(yDirection, normalDirection);\n            } else {\n                vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n                xDirection = normalize(cross(viewY, normalDirection));\n                yDirection = cross(normalDirection, xDirection);\n            }\n            float localViewX = dot(directionToCamera, xDirection);\n            float localViewZ = dot(directionToCamera, normalDirection);\n            vec3 localViewDirection = vec3(localViewX, 0, localViewZ);\n            float localUpX = dot(upDirection, xDirection);\n            float localUpY = dot(upDirection, yDirection);\n            float localUpZ = dot(upDirection, normalDirection);\n            vec3 localUpDirection = vec3(localUpX, localUpY, localUpZ);\n        \n            vec3 vH = normalize(vec3(alpha * localViewX, 0.0, localViewZ));\n            vec3 vT1 = vec3(0.0, 1.0, 0.0);\n            vec3 vT2 = cross(vH, vT1);\n            float s = 0.5 * (1.0 + vH.z);\n        \n            vec3 localHalfDirection = sampleFacetNormal(vH, vT1, vT2, s, alpha);\n            vec3 localLightDirection = vec3(0.0, 0.0, 0.0);\n        \n            localLightDirection = -reflect(localViewDirection, localHalfDirection);\n            vec3 specular = softLightingSpecularSample(luminanceAbove, luminanceBelow, localUpDirection, localViewDirection, localLightDirection, localHalfDirection, alphaSquared, specularBaseColor);\n        \n            localLightDirection = vec3(0.000000, 0.000000, 1.000000);\n            vec3 diffuse = softLightingLuminance(luminanceAbove, luminanceBelow, localUpDirection, localLightDirection) * localLightDirection.z;\n        \n            return specular + diffuse * diffuseBaseColor;\n        }\n        \n        vec3 physicalLight(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            vec3 normalDirection,\n            vec3 directionToCamera,\n            vec3 viewY,\n            float dotNV,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            float ambientOcclusion\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                return softLighting(normalDirection, diffuseBaseColor, specularBaseColor, alpha, directionToCamera, viewY, xyz_type, rgb_parameter) * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(xyz_type, rgb_parameter, surfacePosition, directionToLight, normalIlluminance);\n        \n            float dotNL = positiveDotProduct(normalDirection, directionToLight);\n            vec3 specularColor = brdf(normalDirection, directionToCamera, directionToLight, alpha, dotNV, dotNL, specularBaseColor, normalIlluminance);\n            return (normalIlluminance * dotNL) * ((diffuseBaseColor / kPi) + specularColor);\n        }\n        \n        vec3 physicalLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 baseColor,\n            vec3 directionToCamera,\n            mat4 viewMatrix,\n            float roughness,\n            float metallic,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            float dotNV = positiveDotProduct(surfaceNormal, directionToCamera);\n            float alpha = roughness * roughness;\n            float nonmetallic = 1.0 - metallic;\n            vec3 diffuseBaseColor = nonmetallic * 0.96 * baseColor;\n            vec3 specularBaseColor = nonmetallic * 0.04 * vec3(1.0, 1.0, 1.0) + metallic * baseColor;\n            vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n        \n            vec3 litColor1 = enabledLights[0] == 1.0 ? physicalLight(lights12[0], lights12[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? physicalLight(lights12[2], lights12[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? physicalLight(lights34[0], lights34[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? physicalLight(lights34[2], lights34[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = physicalLight(lights56[0], lights56[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor6 = physicalLight(lights56[2], lights56[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor7 = physicalLight(lights78[0], lights78[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor8 = physicalLight(lights78[2], lights78[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            vec3 normalDirection = normalize(interpolatedNormal) * getNormalSign();\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = physicalLighting(\n                interpolatedPosition,\n                normalDirection,\n                baseColor.rgb,\n                directionToCamera,\n                viewMatrix,\n                roughness,\n                metallic,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, baseColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusion: 'bv', baseColor: 'd8', enabledLights: 'v', lights12: 'cH', lights34: 'dw', lights56: 'dx', lights78: 'dy', metallic: 'eE', roughness: 'e$', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$physicalMesh = F7(
	function (color, roughness, metallic, ambientOcclusion, bounds, webGLMesh, backFaceSetting) {
		return A3(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
			color,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v0, settings) {
					var lights = _v0.a;
					var enabledLights = _v0.b;
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$uniformVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalFragment,
						webGLMesh,
						{
							bv: ambientOcclusion,
							d8: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							v: enabledLights,
							cH: lights.cH,
							dw: lights.dw,
							dx: lights.dx,
							dy: lights.dy,
							eE: metallic,
							b: modelMatrix,
							c: modelScale,
							d: projectionMatrix,
							e$: roughness,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$ConstantLambertianMaterial = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedLambertianMaterial = F3(
	function (a, b, c) {
		return {$: 1, a: a, b: b, c: c};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$UseTexture = function (a) {
	return {$: 0, a: a};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat = function (value) {
	return A2($elm_explorations$linear_algebra$Math$Vector2$vec2, value, 1);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2 = A2($elm_explorations$linear_algebra$Math$Vector2$vec2, 0, 0);
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple = F2(
	function (fallbackData, texture) {
		if (!texture.$) {
			var value = texture.a;
			return _Utils_Tuple2(
				fallbackData,
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat(value));
		} else {
			var data = texture.a.x;
			return _Utils_Tuple2(data, $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple = F2(
	function (fallbackData, channel) {
		if (!channel.$) {
			return _Utils_Tuple2(fallbackData, 0.0);
		} else {
			var data = channel.a.x;
			var format = channel.a.hL;
			return _Utils_Tuple2(
				data,
				function () {
					if (!format) {
						return 1.0;
					} else {
						return -1.0;
					}
				}());
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$resolveLambertian = F3(
	function (materialColorTexture, ambientOcclusionTexture, normalMapTexture) {
		var _v0 = _Utils_Tuple3(materialColorTexture, ambientOcclusionTexture, normalMapTexture);
		if (_v0.a.$ === 1) {
			var data = _v0.a.a.x;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedLambertianMaterial,
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$UseTexture(data),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
		} else {
			if (!_v0.b.$) {
				if (!_v0.c.$) {
					var materialColor = _v0.a.a;
					var ambientOcclusion = _v0.b.a;
					var _v1 = _v0.c;
					return A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$ConstantLambertianMaterial, materialColor, ambientOcclusion);
				} else {
					var materialColor = _v0.a.a;
					var data = _v0.c.a.x;
					return A3(
						$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedLambertianMaterial,
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, materialColor, data),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
				}
			} else {
				var materialColor = _v0.a.a;
				var data = _v0.b.a.x;
				return A3(
					$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedLambertianMaterial,
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, materialColor, data),
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$ConstantPbrMaterial = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial = F5(
	function (a, b, c, d, e) {
		return {$: 1, a: a, b: b, c: c, d: d, e: e};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$Tuple5 = F5(
	function (a, b, c, d, e) {
		return {$: 0, a: a, b: b, c: c, d: d, e: e};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$resolvePbr = F5(
	function (baseColorTexture, roughnessTexture, metallicTexture, ambientOcclusionTexture, normalMapTexture) {
		var _v0 = A5($ianmackenzie$elm_3d_scene$Scene3d$Entity$Tuple5, baseColorTexture, roughnessTexture, metallicTexture, ambientOcclusionTexture, normalMapTexture);
		if (_v0.a.$ === 1) {
			var data = _v0.a.a.x;
			return A5(
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial,
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$UseTexture(data),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, roughnessTexture),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, metallicTexture),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
				A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
		} else {
			if (!_v0.b.$) {
				if (!_v0.c.$) {
					if (!_v0.d.$) {
						if (!_v0.e.$) {
							var baseColor = _v0.a.a;
							var roughness = _v0.b.a;
							var metallic = _v0.c.a;
							var ambientOcclusion = _v0.d.a;
							var _v1 = _v0.e;
							return A4($ianmackenzie$elm_3d_scene$Scene3d$Entity$ConstantPbrMaterial, baseColor, roughness, metallic, ambientOcclusion);
						} else {
							var baseColor = _v0.a.a;
							var data = _v0.e.a.x;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial,
								A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, baseColor, data),
								A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, roughnessTexture),
								A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, metallicTexture),
								A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
								_Utils_Tuple2(data, 1.0));
						}
					} else {
						var baseColor = _v0.a.a;
						var data = _v0.d.a.x;
						return A5(
							$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial,
							A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, baseColor, data),
							A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, roughnessTexture),
							A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, metallicTexture),
							_Utils_Tuple2(data, $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2),
							A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
					}
				} else {
					var baseColor = _v0.a.a;
					var data = _v0.c.a.x;
					return A5(
						$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial,
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, baseColor, data),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, roughnessTexture),
						_Utils_Tuple2(data, $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
				}
			} else {
				var baseColor = _v0.a.a;
				var data = _v0.b.a.x;
				return A5(
					$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedPbrMaterial,
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, baseColor, data),
					_Utils_Tuple2(data, $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2),
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, metallicTexture),
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissiveTextureFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump sampler2D colorTexture;\n        uniform mediump float backlight;\n        uniform highp mat4 sceneProperties;\n        \n        varying mediump vec2 interpolatedUv;\n        \n        float inverseGamma(float u) {\n            if (u <= 0.04045) {\n                return clamp(u / 12.92, 0.0, 1.0);\n            } else {\n                return clamp(pow((u + 0.055) / 1.055, 2.4), 0.0, 1.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 fromSrgb(vec4 srgbColor) {\n            float invAlpha = inverseAlpha(srgbColor.a);\n            return vec4(\n                inverseGamma(srgbColor.r * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.g * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.b * invAlpha) * srgbColor.a,\n                srgbColor.a\n            );\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main () {\n            vec4 linearTextureColor = fromSrgb(texture2D(colorTexture, interpolatedUv));\n            vec4 emissiveColor = vec4(linearTextureColor.rgb * backlight, linearTextureColor.a);\n            gl_FragColor = toSrgb(emissiveColor, sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {backlight: 'd5', colorTexture: 'dc', sceneProperties: 'e'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedEmissiveMesh = F5(
	function (colorData, backlight, bounds, webGLMesh, backFaceSetting) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
			bounds,
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, lights, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$unlitVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissiveTextureFragment,
						webGLMesh,
						{
							d5: $ianmackenzie$elm_units$Luminance$inNits(backlight),
							dc: colorData,
							b: modelMatrix,
							c: modelScale,
							d: projectionMatrix,
							e: sceneProperties,
							f: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        attribute mediump vec2 uv;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n            interpolatedUv = uv;\n            interpolatedTangent = vec4(0.0, 0.0, 0.0, 0.0);\n        }\n    ',
	attributes: {normal: '$8', position: 'iv', uv: 'iU'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedLambertianMesh = F6(
	function (useTextureOrColor, ambientOcclusionData, constantAmbientOcclusion, bounds, webGLMesh, backFaceSetting) {
		if (!useTextureOrColor.$) {
			var materialColorData = useTextureOrColor.a;
			return A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v1, settings) {
						var lights = _v1.a;
						var enabledLights = _v1.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianTextureFragment,
							webGLMesh,
							{_: ambientOcclusionData, aa: constantAmbientOcclusion, bC: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, v: enabledLights, cH: lights.cH, dw: lights.dw, dx: lights.dx, dy: lights.dy, b$: materialColorData, b: modelMatrix, c: modelScale, af: materialColorData, ag: 0.0, d: projectionMatrix, e: sceneProperties, f: viewMatrix});
					}));
		} else {
			var constantMaterialColor = useTextureOrColor.a;
			var dummyTexture = useTextureOrColor.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
				constantMaterialColor,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v2, settings) {
						var lights = _v2.a;
						var enabledLights = _v2.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianTextureFragment,
							webGLMesh,
							{
								_: ambientOcclusionData,
								aa: constantAmbientOcclusion,
								bC: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantMaterialColor),
								v: enabledLights,
								cH: lights.cH,
								dw: lights.dw,
								dx: lights.dx,
								dy: lights.dy,
								b$: dummyTexture,
								b: modelMatrix,
								c: modelScale,
								af: dummyTexture,
								ag: 0.0,
								d: projectionMatrix,
								e: sceneProperties,
								f: viewMatrix
							});
					}));
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedPhysicalMesh = F8(
	function (useTextureOrColor, roughnessData, constantRoughness, metallicData, constantMetallic, bounds, webGLMesh, backFaceSetting) {
		if (!useTextureOrColor.$) {
			var baseColorData = useTextureOrColor.a;
			return A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v1, settings) {
						var lights = _v1.a;
						var enabledLights = _v1.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment,
							webGLMesh,
							{
								_: baseColorData,
								bx: baseColorData,
								aa: $ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat(1),
								bA: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4,
								bD: constantMetallic,
								bE: constantRoughness,
								v: enabledLights,
								cH: lights.cH,
								dw: lights.dw,
								dx: lights.dx,
								dy: lights.dy,
								b0: metallicData,
								b: modelMatrix,
								c: modelScale,
								af: baseColorData,
								ag: 0.0,
								d: projectionMatrix,
								b9: roughnessData,
								e: sceneProperties,
								f: viewMatrix
							});
					}));
		} else {
			var constantBaseColor = useTextureOrColor.a;
			var dummyTexture = useTextureOrColor.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Entity$meshNode,
				constantBaseColor,
				bounds,
				F8(
					function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, _v2, settings) {
						var lights = _v2.a;
						var enabledLights = _v2.b;
						return A5(
							$elm_explorations$webgl$WebGL$entityWith,
							A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$meshSettings, isRightHanded, backFaceSetting, settings),
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex,
							$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment,
							webGLMesh,
							{
								_: dummyTexture,
								bx: dummyTexture,
								aa: $ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat(1),
								bA: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantBaseColor),
								bD: constantMetallic,
								bE: constantRoughness,
								v: enabledLights,
								cH: lights.cH,
								dw: lights.dw,
								dx: lights.dx,
								dy: lights.dy,
								b0: metallicData,
								b: modelMatrix,
								c: modelScale,
								af: dummyTexture,
								ag: 0.0,
								d: projectionMatrix,
								b9: roughnessData,
								e: sceneProperties,
								f: viewMatrix
							});
					}));
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$centerPoint = function (boundingBox) {
	var _v0 = boundingBox;
	var b = _v0;
	var x1 = b.gk;
	var x2 = b.gh;
	var y1 = b.gl;
	var y2 = b.gi;
	var z1 = b.gm;
	var z2 = b.gj;
	return {cm: x1 + (0.5 * (x2 - x1)), cn: y1 + (0.5 * (y2 - y1)), Z: z1 + (0.5 * (z2 - z1))};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds = function (boundingBox) {
	var _v0 = $ianmackenzie$elm_geometry$BoundingBox3d$dimensions(boundingBox);
	var xDimension = _v0.a;
	var yDimension = _v0.b;
	var zDimension = _v0.c;
	return {
		hl: $ianmackenzie$elm_geometry$Point3d$unwrap(
			$ianmackenzie$elm_geometry$BoundingBox3d$centerPoint(boundingBox)),
		hP: xDimension / 2,
		hQ: yDimension / 2,
		hR: zDimension / 2
	};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$mesh = F2(
	function (givenMaterial, givenMesh) {
		switch (givenMaterial.$) {
			case 0:
				if (!givenMaterial.b.$) {
					var color = givenMaterial.b.a;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 2:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 3:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 4:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 5:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 8:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								0);
						case 9:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantMesh,
								color,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								0);
						default:
							var boundingBox = givenMesh.a;
							var radius = givenMesh.b;
							var webGLMesh = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$constantPointMesh,
								color,
								radius,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh);
					}
				} else {
					var _v2 = givenMaterial.a;
					var data = givenMaterial.b.a.x;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 5:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$colorTextureMesh,
								data,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$colorTextureMesh,
								data,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A4(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$colorTextureMesh,
								data,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				}
			case 1:
				if (!givenMaterial.b.$) {
					var emissiveColor = givenMaterial.b.a;
					var backlight = givenMaterial.c;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 2:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 3:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 4:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 5:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 8:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								0);
						case 9:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissiveMesh,
								emissiveColor,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								0);
						default:
							var boundingBox = givenMesh.a;
							var radius = givenMesh.b;
							var webGLMesh = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$emissivePointMesh,
								emissiveColor,
								backlight,
								radius,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh);
					}
				} else {
					var _v5 = givenMaterial.a;
					var data = givenMaterial.b.a.x;
					var backlight = givenMaterial.c;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 5:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedEmissiveMesh,
								data,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedEmissiveMesh,
								data,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedEmissiveMesh,
								data,
								backlight,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				}
			case 2:
				var _v7 = givenMaterial.a;
				var materialColorTexture = givenMaterial.b;
				var ambientOcclusionTexture = givenMaterial.c;
				var normalMapTexture = givenMaterial.d;
				var _v8 = A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$resolveLambertian, materialColorTexture, ambientOcclusionTexture, normalMapTexture);
				if (!_v8.$) {
					var materialColor = _v8.a;
					var ambientOcclusion = _v8.b;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$lambertianMesh,
								materialColor,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$lambertianMesh,
								materialColor,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 5:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$lambertianMesh,
								materialColor,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A5(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$lambertianMesh,
								materialColor,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				} else {
					var useColorOrTexture = _v8.a;
					var _v10 = _v8.b;
					var ambientOcclusionData = _v10.a;
					var constantAmbientOcclusion = _v10.b;
					var _v11 = _v8.c;
					var normalMapData = _v11.a;
					var normalMapType = _v11.b;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 5:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A6(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedLambertianMesh,
								useColorOrTexture,
								ambientOcclusionData,
								constantAmbientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var cullBackFaces = givenMesh.d;
							return A8(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$bumpyLambertianMesh,
								useColorOrTexture,
								ambientOcclusionData,
								constantAmbientOcclusion,
								normalMapData,
								normalMapType,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								cullBackFaces);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				}
			default:
				var _v13 = givenMaterial.a;
				var baseColorTexture = givenMaterial.b;
				var roughnessTexture = givenMaterial.c;
				var metallicTexture = givenMaterial.d;
				var ambientOcclusionTexture = givenMaterial.e;
				var normalMapTexture = givenMaterial.f;
				var _v14 = A5($ianmackenzie$elm_3d_scene$Scene3d$Entity$resolvePbr, baseColorTexture, roughnessTexture, metallicTexture, ambientOcclusionTexture, normalMapTexture);
				if (!_v14.$) {
					var baseColor = _v14.a;
					var roughness = _v14.b;
					var metallic = _v14.c;
					var ambientOcclusion = _v14.d;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A7(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$physicalMesh,
								baseColor,
								roughness,
								metallic,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A7(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$physicalMesh,
								baseColor,
								roughness,
								metallic,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 5:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A7(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$physicalMesh,
								baseColor,
								roughness,
								metallic,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A7(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$physicalMesh,
								baseColor,
								roughness,
								metallic,
								ambientOcclusion,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				} else {
					var useTextureOrColor = _v14.a;
					var _v16 = _v14.b;
					var roughnessData = _v16.a;
					var constantRoughness = _v16.b;
					var _v17 = _v14.c;
					var metallicData = _v17.a;
					var constantMetallic = _v17.b;
					var _v18 = _v14.d;
					var ambientOcclusionData = _v18.a;
					var constantAmbientOcclusion = _v18.b;
					var _v19 = _v14.e;
					var normalMapData = _v19.a;
					var normalMapType = _v19.b;
					switch (givenMesh.$) {
						case 0:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 1:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 2:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 3:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 4:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 5:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 6:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return A8(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$texturedPhysicalMesh,
								useTextureOrColor,
								roughnessData,
								constantRoughness,
								metallicData,
								constantMetallic,
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox),
								webGLMesh,
								backFaceSetting);
						case 7:
							var boundingBox = givenMesh.a;
							var webGLMesh = givenMesh.c;
							var backFaceSetting = givenMesh.d;
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$bumpyPhysicalMesh(useTextureOrColor)(roughnessData)(constantRoughness)(metallicData)(constantMetallic)(ambientOcclusionData)(constantAmbientOcclusion)(normalMapData)(normalMapType)(
								$ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds(boundingBox))(webGLMesh)(backFaceSetting);
						case 8:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						case 9:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
						default:
							return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
					}
				}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$mesh = F2(
	function (givenMaterial, givenMesh) {
		return A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$mesh, givenMaterial, givenMesh);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Triangles = F4(
	function (a, b, c, d) {
		return {$: 1, a: a, b: b, c: c, d: d};
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$aggregateOfHelp = F8(
	function (currentMinX, currentMaxX, currentMinY, currentMaxY, currentMinZ, currentMaxZ, getBoundingBox, items) {
		aggregateOfHelp:
		while (true) {
			if (items.b) {
				var next = items.a;
				var rest = items.b;
				var _v1 = getBoundingBox(next);
				var b = _v1;
				var $temp$currentMinX = A2($elm$core$Basics$min, b.gk, currentMinX),
					$temp$currentMaxX = A2($elm$core$Basics$max, b.gh, currentMaxX),
					$temp$currentMinY = A2($elm$core$Basics$min, b.gl, currentMinY),
					$temp$currentMaxY = A2($elm$core$Basics$max, b.gi, currentMaxY),
					$temp$currentMinZ = A2($elm$core$Basics$min, b.gm, currentMinZ),
					$temp$currentMaxZ = A2($elm$core$Basics$max, b.gj, currentMaxZ),
					$temp$getBoundingBox = getBoundingBox,
					$temp$items = rest;
				currentMinX = $temp$currentMinX;
				currentMaxX = $temp$currentMaxX;
				currentMinY = $temp$currentMinY;
				currentMaxY = $temp$currentMaxY;
				currentMinZ = $temp$currentMinZ;
				currentMaxZ = $temp$currentMaxZ;
				getBoundingBox = $temp$getBoundingBox;
				items = $temp$items;
				continue aggregateOfHelp;
			} else {
				return {gh: currentMaxX, gi: currentMaxY, gj: currentMaxZ, gk: currentMinX, gl: currentMinY, gm: currentMinZ};
			}
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$aggregateOf = F3(
	function (getBoundingBox, first, rest) {
		var _v0 = getBoundingBox(first);
		var b1 = _v0;
		return A8($ianmackenzie$elm_geometry$BoundingBox3d$aggregateOfHelp, b1.gk, b1.gh, b1.gl, b1.gi, b1.gm, b1.gj, getBoundingBox, rest);
	});
var $ianmackenzie$elm_units$Quantity$min = F2(
	function (_v0, _v1) {
		var x = _v0;
		var y = _v1;
		return A2($elm$core$Basics$min, x, y);
	});
var $ianmackenzie$elm_geometry$Point3d$xCoordinate = function (_v0) {
	var p = _v0;
	return p.cm;
};
var $ianmackenzie$elm_geometry$Point3d$yCoordinate = function (_v0) {
	var p = _v0;
	return p.cn;
};
var $ianmackenzie$elm_geometry$Point3d$zCoordinate = function (_v0) {
	var p = _v0;
	return p.Z;
};
var $ianmackenzie$elm_geometry$Triangle3d$boundingBox = function (triangle) {
	var _v0 = $ianmackenzie$elm_geometry$Triangle3d$vertices(triangle);
	var p1 = _v0.a;
	var p2 = _v0.b;
	var p3 = _v0.c;
	var x1 = $ianmackenzie$elm_geometry$Point3d$xCoordinate(p1);
	var y1 = $ianmackenzie$elm_geometry$Point3d$yCoordinate(p1);
	var z1 = $ianmackenzie$elm_geometry$Point3d$zCoordinate(p1);
	var x2 = $ianmackenzie$elm_geometry$Point3d$xCoordinate(p2);
	var y2 = $ianmackenzie$elm_geometry$Point3d$yCoordinate(p2);
	var z2 = $ianmackenzie$elm_geometry$Point3d$zCoordinate(p2);
	var x3 = $ianmackenzie$elm_geometry$Point3d$xCoordinate(p3);
	var y3 = $ianmackenzie$elm_geometry$Point3d$yCoordinate(p3);
	var z3 = $ianmackenzie$elm_geometry$Point3d$zCoordinate(p3);
	return $ianmackenzie$elm_geometry$BoundingBox3d$fromExtrema(
		{
			gh: A2(
				$ianmackenzie$elm_units$Quantity$max,
				x1,
				A2($ianmackenzie$elm_units$Quantity$max, x2, x3)),
			gi: A2(
				$ianmackenzie$elm_units$Quantity$max,
				y1,
				A2($ianmackenzie$elm_units$Quantity$max, y2, y3)),
			gj: A2(
				$ianmackenzie$elm_units$Quantity$max,
				z1,
				A2($ianmackenzie$elm_units$Quantity$max, z2, z3)),
			gk: A2(
				$ianmackenzie$elm_units$Quantity$min,
				x1,
				A2($ianmackenzie$elm_units$Quantity$min, x2, x3)),
			gl: A2(
				$ianmackenzie$elm_units$Quantity$min,
				y1,
				A2($ianmackenzie$elm_units$Quantity$min, y2, y3)),
			gm: A2(
				$ianmackenzie$elm_units$Quantity$min,
				z1,
				A2($ianmackenzie$elm_units$Quantity$min, z2, z3))
		});
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$plainVertex = function (point) {
	return {
		iv: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(point)
	};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangleAttributes = function (triangle) {
	var _v0 = $ianmackenzie$elm_geometry$Triangle3d$vertices(triangle);
	var p1 = _v0.a;
	var p2 = _v0.b;
	var p3 = _v0.c;
	return _Utils_Tuple3(
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$plainVertex(p1),
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$plainVertex(p2),
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$plainVertex(p3));
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangles = function (givenTriangles) {
	if (!givenTriangles.b) {
		return $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyMesh;
	} else {
		var first = givenTriangles.a;
		var rest = givenTriangles.b;
		var webGLMesh = $elm_explorations$webgl$WebGL$triangles(
			A2($elm$core$List$map, $ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangleAttributes, givenTriangles));
		var bounds = A3($ianmackenzie$elm_geometry$BoundingBox3d$aggregateOf, $ianmackenzie$elm_geometry$Triangle3d$boundingBox, first, rest);
		return A4($ianmackenzie$elm_3d_scene$Scene3d$Types$Triangles, bounds, givenTriangles, webGLMesh, 0);
	}
};
var $author$project$View$PondScene$backdrop = function () {
	var b = $ianmackenzie$elm_geometry$BoundingBox3d$extrema($author$project$View$PondScene$sceneBounds);
	var far = A3($ianmackenzie$elm_geometry$Point3d$xyz, b.gh, b.gi, b.gj);
	return A2(
		$ianmackenzie$elm_3d_scene$Scene3d$mesh,
		$ianmackenzie$elm_3d_scene$Scene3d$Material$color($avh4$elm_color$Color$black),
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangles(
			_List_fromArray(
				[
					A3(
					$ianmackenzie$elm_geometry$Triangle3d$from,
					A3($ianmackenzie$elm_geometry$Point3d$xyz, b.gk, b.gl, b.gm),
					far,
					far)
				])));
}();
var $elm_explorations$webgl$WebGL$Internal$ClearColor = F4(
	function (a, b, c, d) {
		return {$: 4, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$webgl$WebGL$clearColor = $elm_explorations$webgl$WebGL$Internal$ClearColor;
var $author$project$View$Scene$Shape$disc = F3(
	function (sides, paint, shade) {
		return A3(
			$author$project$View$Scene$Shape$lathe,
			sides,
			paint,
			_List_fromArray(
				[
					_Utils_Tuple3(1, 0, shade),
					_Utils_Tuple3(0, 0, shade)
				]));
	});
var $author$project$View$Scene$Models$egg = F2(
	function (paint, _v0) {
		var a = _v0.a;
		var b = _v0.b;
		var c = _v0.c;
		return A4(
			$author$project$View$Scene$Shape$stretch,
			a,
			b,
			c,
			A3($author$project$View$Scene$Shape$ball, 8, 5, paint));
	});
var $author$project$View$Scene$Models$burrow = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A3(
			$author$project$View$Scene$Shape$lathe,
			10,
			40,
			_List_fromArray(
				[
					_Utils_Tuple3(0.24, -0.03, 0.4),
					_Utils_Tuple3(0.17, 0.09, 1),
					_Utils_Tuple3(0.1, 0.1, 0.9),
					_Utils_Tuple3(0.08, 0.03, 0.1)
				])),
			A4(
			$author$project$View$Scene$Shape$move,
			0,
			0,
			0.05,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.1,
				A3($author$project$View$Scene$Shape$disc, 8, 20, 0))),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0.1,
					0.045 * s,
					0.1,
					A2(
						$author$project$View$Scene$Shape$turn,
						0.3 * s,
						A2(
							$author$project$View$Scene$Models$egg,
							22,
							_Utils_Tuple3(0.09, 0.03, 0.03))));
			})
		]));
var $author$project$View$Scene$Models$crayfish = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			0.08,
			0,
			0.13,
			A2(
				$author$project$View$Scene$Models$egg,
				22,
				_Utils_Tuple3(0.24, 0.13, 0.12))),
			A4(
			$author$project$View$Scene$Shape$move,
			0.3,
			0,
			0.15,
			A2(
				$author$project$View$Scene$Models$egg,
				23,
				_Utils_Tuple3(0.1, 0.07, 0.06))),
			A2(
			$elm$core$List$concatMap,
			function (i) {
				var k = i;
				return A4(
					$author$project$View$Scene$Shape$move,
					(-0.17) - (0.085 * k),
					0,
					0.11 - (0.012 * k),
					A2(
						$author$project$View$Scene$Models$egg,
						(!A2($elm$core$Basics$modBy, 2, i)) ? 23 : 22,
						_Utils_Tuple3(0.075, 0.115 - (0.013 * k), 0.09 - (0.012 * k))));
			},
			A2($elm$core$List$range, 0, 3)),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.53,
			0,
			0.06,
			A2(
				$author$project$View$Scene$Models$egg,
				22,
				_Utils_Tuple3(0.1, 0.05, 0.02))),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					-0.5,
					0.075 * s,
					0.06,
					A2(
						$author$project$View$Scene$Shape$turn,
						(-0.6) * s,
						A2(
							$author$project$View$Scene$Models$egg,
							23,
							_Utils_Tuple3(0.1, 0.045, 0.02))));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A5(
							$author$project$View$Scene$Shape$stick,
							5,
							23,
							_Utils_Tuple2(0.03, 0.04),
							_Utils_Tuple3(0.2, 0.1 * s, 0.11),
							_Utils_Tuple3(0.4, 0.23 * s, 0.13)),
							A4(
							$author$project$View$Scene$Shape$move,
							0.51,
							0.22 * s,
							0.14,
							A2(
								$author$project$View$Scene$Shape$turn,
								(-0.25) * s,
								A2(
									$author$project$View$Scene$Models$egg,
									22,
									_Utils_Tuple3(0.13, 0.065, 0.055)))),
							A4(
							$author$project$View$Scene$Shape$move,
							0.64,
							0.21 * s,
							0.14,
							A2(
								$author$project$View$Scene$Shape$turn,
								(-0.45) * s,
								A2(
									$author$project$View$Scene$Models$egg,
									22,
									_Utils_Tuple3(0.11, 0.028, 0.035)))),
							A4(
							$author$project$View$Scene$Shape$move,
							0.63,
							0.135 * s,
							0.14,
							A2(
								$author$project$View$Scene$Shape$turn,
								0.05 * s,
								A2(
									$author$project$View$Scene$Models$egg,
									23,
									_Utils_Tuple3(0.09, 0.024, 0.03))))
						]));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A2(
					$elm$core$List$concatMap,
					function (i) {
						var x = 0.14 - (0.11 * i);
						return A5(
							$author$project$View$Scene$Shape$stick,
							4,
							23,
							_Utils_Tuple2(0.016, 0.01),
							_Utils_Tuple3(x, 0.1 * s, 0.1),
							_Utils_Tuple3(x - 0.05, 0.28 * s, 0.01));
					},
					A2($elm$core$List$range, 0, 2));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0.32,
					0.06 * s,
					0.21,
					A2(
						$author$project$View$Scene$Shape$grow,
						0.028,
						A3($author$project$View$Scene$Shape$ball, 5, 4, 20)));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					24,
					_Utils_Tuple2(0.009, 0.004),
					_Utils_Tuple3(0.36, 0.03 * s, 0.17),
					_Utils_Tuple3(0.72, 0.36 * s, 0.26));
			})
		]));
var $author$project$View$PondScene$dotCount = F3(
	function (seed, count, unit) {
		var x = count / unit;
		var whole = $elm$core$Basics$floor(x);
		return (_Utils_cmp(
			$author$project$View$Scene$Palette$hash(seed),
			x - whole) < 0) ? (whole + 1) : whole;
	});
var $author$project$View$Scene$Models$juvenile = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			0,
			0,
			0.1,
			A4(
				$author$project$View$Scene$Shape$stretch,
				0.2,
				0.1,
				0.1,
				A3($author$project$View$Scene$Shape$ball, 6, 4, 24))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.24,
			0,
			0.08,
			A4(
				$author$project$View$Scene$Shape$stretch,
				0.16,
				0.07,
				0.07,
				A3($author$project$View$Scene$Shape$ball, 5, 3, 24))),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0.26,
					0.11 * s,
					0.1,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.11,
						0.045,
						0.05,
						A3($author$project$View$Scene$Shape$ball, 5, 3, 24)));
			})
		]));
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Group = function (a) {
	return {$: 5, a: a};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$collectNodes = F2(
	function (drawables, accumulated) {
		collectNodes:
		while (true) {
			if (!drawables.b) {
				return accumulated;
			} else {
				var node = drawables.a;
				var rest = drawables.b;
				var $temp$drawables = rest,
					$temp$accumulated = A2($elm$core$List$cons, node, accumulated);
				drawables = $temp$drawables;
				accumulated = $temp$accumulated;
				continue collectNodes;
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$group = function (drawables) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Types$Group(
		A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$collectNodes, drawables, _List_Nil));
};
var $ianmackenzie$elm_3d_scene$Scene3d$group = function (entities) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Entity$group(entities);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$ShadowNode = function (a) {
	return {$: 3, a: a};
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$shadowFragment = {
	src: '\n        precision lowp float;\n        \n        void main () {\n            gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);\n        }\n    ',
	attributes: {},
	uniforms: {}
};
var $elm_explorations$webgl$WebGL$Settings$StencilTest$Test = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$always = 519;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$Operation = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$decrement = 7683;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$increment = 7682;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$keep = 7680;
var $elm_explorations$webgl$WebGL$Internal$StencilTest = function (a) {
	return function (b) {
		return function (c) {
			return function (d) {
				return function (e) {
					return function (f) {
						return function (g) {
							return function (h) {
								return function (i) {
									return function (j) {
										return function (k) {
											return {$: 2, a: a, b: b, c: c, d: d, e: e, f: f, g: g, h: h, i: i, j: j, k: k};
										};
									};
								};
							};
						};
					};
				};
			};
		};
	};
};
var $elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate = F3(
	function (_v0, options1, options2) {
		var ref = _v0.eY;
		var mask = _v0.eB;
		var writeMask = _v0.fm;
		var expandTest = F2(
			function (_v2, fn) {
				var expandedTest = _v2;
				return fn(expandedTest);
			});
		var expandOp = F2(
			function (_v1, fn) {
				var op = _v1;
				return fn(op);
			});
		var expand = function (options) {
			return A2(
				$elm$core$Basics$composeR,
				expandTest(options.cV),
				A2(
					$elm$core$Basics$composeR,
					expandOp(options.cy),
					A2(
						$elm$core$Basics$composeR,
						expandOp(options.c1),
						expandOp(options.c2))));
		};
		return A2(
			expand,
			options2,
			A2(
				expand,
				options1,
				A3($elm_explorations$webgl$WebGL$Internal$StencilTest, ref, mask, writeMask)));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$leftHandedStencilTest = A3(
	$elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate,
	{eB: 0, eY: 0, fm: 15},
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$decrement},
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$increment});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$rightHandedStencilTest = A3(
	$elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate,
	{eB: 0, eY: 0, fm: 15},
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$increment},
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$decrement});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$shadowSettings = F2(
	function (isRightHanded, settings) {
		return isRightHanded ? A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$rightHandedStencilTest, settings) : A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$leftHandedStencilTest, settings);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$shadowVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 shadowLight;\n        \n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        vec3 getDirectionToLight(vec3 surfacePosition, vec4 xyz_type, vec4 rgb_parameter) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                return xyz_type.xyz;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                return normalize(lightPosition - surfacePosition);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 shadowVertexPosition(vec3 position, vec3 normal, mat4 shadowLight, vec4 modelScale, mat4 modelMatrix, mat4 viewMatrix, mat4 projectionMatrix, mat4 sceneProperties) {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            vec3 worldNormal = getWorldNormal(normal, vec4(modelScale.xyz, 1.0), modelMatrix);\n            vec4 xyz_type = shadowLight[0];\n            vec4 rgb_parameter = shadowLight[1];\n            vec3 directionToLight = getDirectionToLight(worldPosition.xyz, xyz_type, rgb_parameter);\n            vec3 offset = vec3(0.0, 0.0, 0.0);\n            float sceneDiameter = sceneProperties[3][1];\n            if (dot(directionToLight, worldNormal) <= 0.0) {\n                offset = -sceneDiameter * directionToLight;\n            } else {\n                offset = -0.001 * sceneDiameter * directionToLight;\n            }\n            vec4 offsetPosition = worldPosition + vec4(offset, 0.0);\n            return projectionMatrix * (viewMatrix * offsetPosition);\n        }\n        \n        void main () {\n            gl_Position = shadowVertexPosition(\n                position,\n                normal,\n                shadowLight,\n                modelScale,\n                modelMatrix,\n                viewMatrix,\n                projectionMatrix,\n                sceneProperties\n            );\n        }\n    ',
	attributes: {normal: '$8', position: 'iv'},
	uniforms: {modelMatrix: 'b', modelScale: 'c', projectionMatrix: 'd', sceneProperties: 'e', shadowLight: 'dU', viewMatrix: 'f'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$shadowDrawFunction = function (givenShadow) {
	if (!givenShadow.$) {
		return $elm$core$Maybe$Nothing;
	} else {
		var webGLMesh = givenShadow.c;
		return $elm$core$Maybe$Just(
			F8(
				function (sceneProperties, modelScale, modelMatrix, isRightHanded, viewMatrix, projectionMatrix, shadowLight, settings) {
					return A5(
						$elm_explorations$webgl$WebGL$entityWith,
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$shadowSettings, isRightHanded, settings),
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$shadowVertex,
						$ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$shadowFragment,
						webGLMesh,
						{b: modelMatrix, c: modelScale, d: projectionMatrix, e: sceneProperties, dU: shadowLight, f: viewMatrix});
				}));
	}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$shadow = function (givenShadow) {
	var _v0 = $ianmackenzie$elm_3d_scene$Scene3d$Entity$shadowDrawFunction(givenShadow);
	if (!_v0.$) {
		var drawFunction = _v0.a;
		return $ianmackenzie$elm_3d_scene$Scene3d$Types$ShadowNode(drawFunction);
	} else {
		return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
	}
};
var $ianmackenzie$elm_3d_scene$Scene3d$meshWithShadow = F3(
	function (givenMaterial, givenMesh, givenShadow) {
		return $ianmackenzie$elm_3d_scene$Scene3d$group(
			_List_fromArray(
				[
					A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$mesh, givenMaterial, givenMesh),
					$ianmackenzie$elm_3d_scene$Scene3d$Entity$shadow(givenShadow)
				]));
	});
var $ianmackenzie$elm_geometry$Vector3d$meters = F3(
	function (x, y, z) {
		return {cm: x, cn: y, Z: z};
	});
var $ianmackenzie$elm_geometry$Axis3d$direction = function (_v0) {
	var axis = _v0;
	return axis.hu;
};
var $ianmackenzie$elm_geometry$Axis3d$originPoint = function (_v0) {
	var axis = _v0;
	return axis.gv;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$rotateAround = F2(
	function (axis, _v0) {
		var angle = _v0;
		var p0 = $ianmackenzie$elm_geometry$Point3d$unwrap(
			$ianmackenzie$elm_geometry$Axis3d$originPoint(axis));
		var halfAngle = 0.5 * angle;
		var qw = $elm$core$Basics$cos(halfAngle);
		var sinHalfAngle = $elm$core$Basics$sin(halfAngle);
		var a = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Axis3d$direction(axis));
		var qx = a.cm * sinHalfAngle;
		var wx = qw * qx;
		var xx = qx * qx;
		var qy = a.cn * sinHalfAngle;
		var wy = qw * qy;
		var xy = qx * qy;
		var yy = qy * qy;
		var a22 = 1 - (2 * (xx + yy));
		var qz = a.Z * sinHalfAngle;
		var wz = qw * qz;
		var a01 = 2 * (xy - wz);
		var a10 = 2 * (xy + wz);
		var xz = qx * qz;
		var a02 = 2 * (xz + wy);
		var a20 = 2 * (xz - wy);
		var yz = qy * qz;
		var a12 = 2 * (yz - wx);
		var a21 = 2 * (yz + wx);
		var zz = qz * qz;
		var a00 = 1 - (2 * (yy + zz));
		var a11 = 1 - (2 * (xx + zz));
		return {fT: true, y: a00, z: a10, A: a20, B: a01, C: a11, D: a21, E: a02, F: a12, G: a22, N: ((p0.cm - (a00 * p0.cm)) - (a01 * p0.cn)) - (a02 * p0.Z), O: ((p0.cn - (a10 * p0.cm)) - (a11 * p0.cn)) - (a12 * p0.Z), P: ((p0.Z - (a20 * p0.cm)) - (a21 * p0.cn)) - (a22 * p0.Z), dR: 1};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed = F2(
	function (a, b) {
		return {$: 6, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$compose = F2(
	function (t1, t2) {
		return {
			fT: _Utils_eq(t1.fT, t2.fT),
			y: ((t1.y * t2.y) + (t1.z * t2.B)) + (t1.A * t2.E),
			z: ((t1.y * t2.z) + (t1.z * t2.C)) + (t1.A * t2.F),
			A: ((t1.y * t2.A) + (t1.z * t2.D)) + (t1.A * t2.G),
			B: ((t1.B * t2.y) + (t1.C * t2.B)) + (t1.D * t2.E),
			C: ((t1.B * t2.z) + (t1.C * t2.C)) + (t1.D * t2.F),
			D: ((t1.B * t2.A) + (t1.C * t2.D)) + (t1.D * t2.G),
			E: ((t1.E * t2.y) + (t1.F * t2.B)) + (t1.G * t2.E),
			F: ((t1.E * t2.z) + (t1.F * t2.C)) + (t1.G * t2.F),
			G: ((t1.E * t2.A) + (t1.F * t2.D)) + (t1.G * t2.G),
			N: t2.N + ((((t1.N * t2.y) + (t1.O * t2.B)) + (t1.P * t2.E)) * t2.dR),
			O: t2.O + ((((t1.N * t2.z) + (t1.O * t2.C)) + (t1.P * t2.F)) * t2.dR),
			P: t2.P + ((((t1.N * t2.A) + (t1.O * t2.D)) + (t1.P * t2.G)) * t2.dR),
			dR: t1.dR * t2.dR
		};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$transformBy = F2(
	function (transformation, _v0) {
		var node = _v0;
		switch (node.$) {
			case 0:
				return $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty;
			case 6:
				var existingTransformation = node.a;
				var underlyingNode = node.b;
				var compositeTransformation = A2($ianmackenzie$elm_3d_scene$Scene3d$Transformation$compose, existingTransformation, transformation);
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, compositeTransformation, underlyingNode);
			case 1:
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, transformation, node);
			case 2:
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, transformation, node);
			case 4:
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, transformation, node);
			case 3:
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, transformation, node);
			default:
				return A2($ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed, transformation, node);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$rotateAround = F3(
	function (axis, angle, givenDrawable) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$transformBy,
			A2($ianmackenzie$elm_3d_scene$Scene3d$Transformation$rotateAround, axis, angle),
			givenDrawable);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$rotateAround = F3(
	function (axis, angle, entity) {
		return A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$rotateAround, axis, angle, entity);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$scaleAbout = F2(
	function (point, k) {
		var p = $ianmackenzie$elm_geometry$Point3d$unwrap(point);
		var oneMinusK = 1 - k;
		return {fT: k >= 0, y: 1, z: 0, A: 0, B: 0, C: 1, D: 0, E: 0, F: 0, G: 1, N: oneMinusK * p.cm, O: oneMinusK * p.cn, P: oneMinusK * p.Z, dR: k};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$scaleAbout = F3(
	function (centerPoint, scale, givenDrawable) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$transformBy,
			A2($ianmackenzie$elm_3d_scene$Scene3d$Transformation$scaleAbout, centerPoint, scale),
			givenDrawable);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$scaleAbout = F3(
	function (centerPoint, scale, entity) {
		return A3($ianmackenzie$elm_3d_scene$Scene3d$Entity$scaleAbout, centerPoint, scale, entity);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$LambertianMaterial = F4(
	function (a, b, c, d) {
		return {$: 2, a: a, b: b, c: c, d: d};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$NoNormalMap = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$LinearRgb = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$inverseGamma = function (u) {
	return A3(
		$elm$core$Basics$clamp,
		0,
		1,
		(u <= 0.04045) ? (u / 12.92) : A2($elm$core$Basics$pow, (u + 0.055) / 1.055, 2.4));
};
var $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$colorToLinearRgb = function (color) {
	var _v0 = $avh4$elm_color$Color$toRgba(color);
	var red = _v0.eX;
	var green = _v0.ek;
	var blue = _v0.ea;
	var alpha = _v0.bu;
	return A4(
		$elm_explorations$linear_algebra$Math$Vector4$vec4,
		$ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$inverseGamma(red),
		$ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$inverseGamma(green),
		$ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$inverseGamma(blue),
		alpha);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Material$constant = function (givenValue) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Types$Constant(givenValue);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Material$map = F2(
	function (_function, texture) {
		if (!texture.$) {
			var value = texture.a;
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$Constant(
				_function(value));
		} else {
			var properties = texture.a;
			return $ianmackenzie$elm_3d_scene$Scene3d$Types$Texture(properties);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Material$texturedMatte = function (colorTexture) {
	return A4(
		$ianmackenzie$elm_3d_scene$Scene3d$Types$LambertianMaterial,
		0,
		A2($ianmackenzie$elm_3d_scene$Scene3d$Material$map, $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$colorToLinearRgb, colorTexture),
		$ianmackenzie$elm_3d_scene$Scene3d$Material$constant(1),
		$ianmackenzie$elm_3d_scene$Scene3d$Types$NoNormalMap);
};
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$translateBy = function (displacement) {
	var v = $ianmackenzie$elm_geometry$Vector3d$unwrap(displacement);
	return {fT: true, y: 1, z: 0, A: 0, B: 0, C: 1, D: 0, E: 0, F: 0, G: 1, N: v.cm, O: v.cn, P: v.Z, dR: 1};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$translateBy = F2(
	function (displacement, givenDrawable) {
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Entity$transformBy,
			$ianmackenzie$elm_3d_scene$Scene3d$Transformation$translateBy(displacement),
			givenDrawable);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$translateBy = F2(
	function (displacement, entity) {
		return A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$translateBy, displacement, entity);
	});
var $ianmackenzie$elm_geometry$Geometry$Types$Axis3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Axis3d$through = F2(
	function (givenPoint, givenDirection) {
		return {hu: givenDirection, gv: givenPoint};
	});
var $ianmackenzie$elm_geometry$Axis3d$z = A2($ianmackenzie$elm_geometry$Axis3d$through, $ianmackenzie$elm_geometry$Point3d$origin, $ianmackenzie$elm_geometry$Direction3d$z);
var $author$project$View$PondScene$put = F3(
	function (frame, model, pose) {
		var material = $ianmackenzie$elm_3d_scene$Scene3d$Material$texturedMatte(frame.h5.iw);
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$translateBy,
			A3($ianmackenzie$elm_geometry$Vector3d$meters, pose.cm, pose.cn, pose.Z),
			A3(
				$ianmackenzie$elm_3d_scene$Scene3d$rotateAround,
				$ianmackenzie$elm_geometry$Axis3d$z,
				$ianmackenzie$elm_units$Angle$radians(pose.r),
				A3(
					$ianmackenzie$elm_3d_scene$Scene3d$scaleAbout,
					$ianmackenzie$elm_geometry$Point3d$origin,
					pose.X,
					function () {
						var _v0 = model.iC;
						if (!_v0.$) {
							var shadow = _v0.a;
							return A3($ianmackenzie$elm_3d_scene$Scene3d$meshWithShadow, material, model.ft, shadow);
						} else {
							return A2($ianmackenzie$elm_3d_scene$Scene3d$mesh, material, model.ft);
						}
					}())));
	});
var $author$project$View$PondScene$still = function (seed) {
	return {
		dj: $author$project$View$Scene$Palette$hash(seed * 17) - 0.5,
		dk: $author$project$View$Scene$Palette$hash(seed * 23) - 0.5,
		r: (2 * $elm$core$Basics$pi) * $author$project$View$Scene$Palette$hash(seed * 29)
	};
};
var $author$project$View$PondScene$swimZ = F4(
	function (frame, depthShown, x, y) {
		return A2(
			$elm$core$Basics$max,
			A3($author$project$View$Scene$Ground$height, frame.ah.k, x, y) + 0.01,
			frame.aM - depthShown);
	});
var $author$project$View$PondScene$wander = F3(
	function (period, seed, moment) {
		var t = (moment / period) + $author$project$View$Scene$Palette$hash(seed * 3);
		var point = function (k) {
			return _Utils_Tuple2(
				$author$project$View$Scene$Palette$hash((seed * 17) + (k * 101)) - 0.5,
				$author$project$View$Scene$Palette$hash((seed * 23) + (k * 103)) - 0.5);
		};
		var i = $elm$core$Basics$floor(t);
		var ease = function (k) {
			return (k * k) * (3 - (2 * k));
		};
		var k0 = ease(t - i);
		var aim = F2(
			function (_v2, _v3) {
				var ax = _v2.a;
				var ay = _v2.b;
				var bx = _v3.a;
				var by = _v3.b;
				return A2($elm$core$Basics$atan2, by - ay, bx - ax);
			});
		var _v0 = point(i + 1);
		var x1 = _v0.a;
		var y1 = _v0.b;
		var _v1 = point(i);
		var x0 = _v1.a;
		var y0 = _v1.b;
		var h0 = A2(
			aim,
			_Utils_Tuple2(x0, y0),
			_Utils_Tuple2(x1, y1));
		var previous = A2(
			aim,
			point(i - 1),
			_Utils_Tuple2(x0, y0));
		var swing = (h0 - previous) - ((2 * $elm$core$Basics$pi) * $elm$core$Basics$round((h0 - previous) / (2 * $elm$core$Basics$pi)));
		return {
			dj: x0 + ((x1 - x0) * k0),
			dk: y0 + ((y1 - y0) * k0),
			r: previous + (swing * ease(
				A3($elm$core$Basics$clamp, 0, 1, (t - i) * 4)))
		};
	});
var $author$project$View$PondScene$crayfish = F3(
	function (frame, unit, world) {
		var lively = $author$project$Domain$Crayfish$activity(
			$author$project$Domain$World$waterTemperature(world)) > 0.3;
		var around = F2(
			function (_v4, seed) {
				var x = _v4.a;
				var y = _v4.b;
				return lively ? A3($author$project$View$PondScene$wander, 3.5, seed, frame.dD) : $author$project$View$PondScene$still(seed);
			});
		var some = F6(
			function (model, size, salt, count, each, t) {
				return A2(
					$elm$core$List$map,
					function (k) {
						var seed = ((t.gN * 31) + (k * 7)) + salt;
						var _v2 = $author$project$View$Scene$Ground$centerOf(t);
						var cx = _v2.a;
						var cy = _v2.b;
						var at = A2(
							around,
							_Utils_Tuple2(cx, cy),
							seed);
						var _v3 = _Utils_Tuple2(cx + (at.dj * 0.95), cy + (at.dk * 0.95));
						var x = _v3.a;
						var y = _v3.b;
						return A3(
							$author$project$View$PondScene$put,
							frame,
							model,
							{
								r: at.r,
								X: size * (0.9 + (0.2 * $author$project$View$Scene$Palette$hash(seed))),
								cm: x,
								cn: y,
								Z: A4($author$project$View$PondScene$swimZ, frame, 0.24, x, y)
							});
					},
					A2(
						$elm$core$List$range,
						1,
						A3($author$project$View$PondScene$dotCount, (t.gN * 101) + salt, count, each)));
			});
		return A2(
			$elm$core$List$concatMap,
			function (c) {
				var t = $author$project$Domain$Pond$waterTile(c);
				var p = A2($author$project$Domain$World$patchAt, c, world).a;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A6(
							some,
							$author$project$View$Scene$Models$crayfish,
							0.78,
							11,
							A2(
								$author$project$Domain$Crayfish$get,
								A2($author$project$Domain$Crayfish$Adult, 1, 0),
								p),
							unit.fp,
							t),
							A6(
							some,
							$author$project$View$Scene$Models$crayfish,
							0.56,
							23,
							A2(
								$author$project$Domain$Crayfish$get,
								A2($author$project$Domain$Crayfish$Adult, 0, 0),
								p),
							unit.fp,
							t),
							A6(
							some,
							$author$project$View$Scene$Models$juvenile,
							0.75,
							41,
							A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Subadult, p),
							unit.cC,
							t),
							A6(
							some,
							$author$project$View$Scene$Models$juvenile,
							0.5,
							37,
							A2($author$project$Domain$Crayfish$get, $author$project$Domain$Crayfish$Juvenile, p),
							unit.cC,
							t),
							A2(
							$elm$core$List$map,
							function (k) {
								var at = $author$project$View$PondScene$still((t.gN * 13) + (k * 5));
								var _v0 = $author$project$View$Scene$Ground$centerOf(t);
								var cx = _v0.a;
								var cy = _v0.b;
								var _v1 = _Utils_Tuple2(cx + (at.dj * 0.8), cy + (at.dk * 0.8));
								var x = _v1.a;
								var y = _v1.b;
								return A3(
									$author$project$View$PondScene$put,
									frame,
									$author$project$View$Scene$Models$burrow,
									{
										r: at.r,
										X: 1,
										cm: x,
										cn: y,
										Z: A4($author$project$View$PondScene$swimZ, frame, 0.16, x, y)
									});
							},
							A2(
								$elm$core$List$range,
								1,
								A3(
									$author$project$View$PondScene$dotCount,
									t.gN * 7,
									$author$project$Domain$Crayfish$burrowed(p) + $author$project$Domain$Crayfish$brooding(p),
									unit.fw)))
						]));
			},
			$author$project$Domain$Pond$waterCells(world.k));
	});
var $elm_explorations$webgl$WebGL$Internal$Depth = function (a) {
	return {$: 1, a: a};
};
var $elm_explorations$webgl$WebGL$depth = $elm_explorations$webgl$WebGL$Internal$Depth;
var $author$project$View$Scene$Water$driftFragment = {
	src: '\n        precision highp float;\n        uniform vec3 color;\n        uniform vec3 color2;\n        varying vec3 place;\n\n        void main() {\n            float d = length(place.xy);\n            float a = smoothstep(1.0, 0.75, d) * 0.92;\n            gl_FragColor = vec4(mix(color, color2, step(0.5, place.z)) * a, a);\n        }\n    ',
	attributes: {},
	uniforms: {color: 'R', color2: 'db'}
};
var $author$project$View$Scene$Water$driftVertex = {
	src: '\n        precision highp float;\n        attribute vec3 start;\n        attribute vec3 corner;\n        uniform mat4 view;\n        uniform float time;\n        uniform float fall;\n        uniform float size;\n        varying vec3 place;\n\n        void main() {\n            float z = mod(start.z - time * fall * (0.7 + corner.z * 0.6), 7.0);\n            float sway = time * 1.3 + corner.z * 40.0;\n            float spin = sway * 1.7;\n            vec3 at = vec3(start.x + sin(sway) * 0.35 + (7.0 - z) * 0.25, start.y + cos(sway * 0.8) * 0.2, z);\n            vec2 q = corner.xy * vec2(1.0, 0.35 + 0.65 * abs(cos(spin))) * size;\n            q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * q;\n            place = corner;\n            gl_Position = view * vec4(at + vec3(q.x, q.y * 0.6, q.y * 0.7), 1.0);\n        }\n    ',
	attributes: {corner: 'fA', start: 'gV'},
	uniforms: {fall: 'dm', size: 'X', time: 'iM', view: 'iY'}
};
var $author$project$View$Scene$Water$flakes = function (count) {
	return $elm_explorations$webgl$WebGL$triangles(
		A2(
			$elm$core$List$concatMap,
			function (k) {
				var start = A3(
					$elm_explorations$linear_algebra$Math$Vector3$vec3,
					(-16) + (32 * $author$project$View$Scene$Palette$hash((k * 3) + 1)),
					(-9) + (22 * $author$project$View$Scene$Palette$hash((k * 5) + 2)),
					7 * $author$project$View$Scene$Palette$hash((k * 7) + 3));
				var at = F2(
					function (x, y) {
						return {
							fA: A3(
								$elm_explorations$linear_algebra$Math$Vector3$vec3,
								x,
								y,
								$author$project$View$Scene$Palette$hash(k * 11)),
							gV: start
						};
					});
				return _List_fromArray(
					[
						_Utils_Tuple3(
						A2(at, -1, -1),
						A2(at, 1, -1),
						A2(at, 1, 1)),
						_Utils_Tuple3(
						A2(at, -1, -1),
						A2(at, 1, 1),
						A2(at, -1, 1))
					]);
			},
			A2($elm$core$List$range, 1, count)));
};
var $author$project$View$Scene$Water$fewFlakes = $author$project$View$Scene$Water$flakes(70);
var $author$project$View$Scene$Water$manyFlakes = $author$project$View$Scene$Water$flakes(260);
var $elm_explorations$webgl$WebGL$Internal$Blend = function (a) {
	return function (b) {
		return function (c) {
			return function (d) {
				return function (e) {
					return function (f) {
						return function (g) {
							return function (h) {
								return function (i) {
									return function (j) {
										return {$: 0, a: a, b: b, c: c, d: d, e: e, f: f, g: g, h: h, i: i, j: j};
									};
								};
							};
						};
					};
				};
			};
		};
	};
};
var $elm_explorations$webgl$WebGL$Settings$Blend$custom = function (_v0) {
	var r = _v0.dN;
	var g = _v0.$7;
	var b = _v0.c8;
	var a = _v0.c3;
	var color = _v0.R;
	var alpha = _v0.bu;
	var expand = F2(
		function (_v1, _v2) {
			var eq1 = _v1.a;
			var f11 = _v1.b;
			var f12 = _v1.c;
			var eq2 = _v2.a;
			var f21 = _v2.b;
			var f22 = _v2.c;
			return $elm_explorations$webgl$WebGL$Internal$Blend(eq1)(f11)(f12)(eq2)(f21)(f22)(r)(g)(b)(a);
		});
	return A2(expand, color, alpha);
};
var $elm_explorations$webgl$WebGL$Settings$Blend$Blender = F3(
	function (a, b, c) {
		return {$: 0, a: a, b: b, c: c};
	});
var $elm_explorations$webgl$WebGL$Settings$Blend$customAdd = F2(
	function (_v0, _v1) {
		var factor1 = _v0;
		var factor2 = _v1;
		return A3($elm_explorations$webgl$WebGL$Settings$Blend$Blender, 32774, factor1, factor2);
	});
var $elm_explorations$webgl$WebGL$Settings$Blend$add = F2(
	function (factor1, factor2) {
		return $elm_explorations$webgl$WebGL$Settings$Blend$custom(
			{
				c3: 0,
				bu: A2($elm_explorations$webgl$WebGL$Settings$Blend$customAdd, factor1, factor2),
				c8: 0,
				R: A2($elm_explorations$webgl$WebGL$Settings$Blend$customAdd, factor1, factor2),
				$7: 0,
				dN: 0
			});
	});
var $elm_explorations$webgl$WebGL$Internal$DepthTest = F4(
	function (a, b, c, d) {
		return {$: 1, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual = function (_v0) {
	var write = _v0.i0;
	var near = _v0.id;
	var far = _v0.hG;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 515, write, near, far);
};
var $elm_explorations$webgl$WebGL$Settings$Blend$Factor = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Settings$Blend$one = 1;
var $elm_explorations$webgl$WebGL$Settings$Blend$oneMinusSrcAlpha = 771;
var $author$project$View$Scene$Water$settings = _List_fromArray(
	[
		A2($elm_explorations$webgl$WebGL$Settings$Blend$add, $elm_explorations$webgl$WebGL$Settings$Blend$one, $elm_explorations$webgl$WebGL$Settings$Blend$oneMinusSrcAlpha),
		$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
		{hG: 1, id: 0, i0: false})
	]);
var $author$project$View$Scene$Water$drift = F3(
	function (kind, view, time) {
		return A5(
			$elm_explorations$webgl$WebGL$entityWith,
			$author$project$View$Scene$Water$settings,
			$author$project$View$Scene$Water$driftVertex,
			$author$project$View$Scene$Water$driftFragment,
			function () {
				if (kind === 2) {
					return $author$project$View$Scene$Water$manyFlakes;
				} else {
					return $author$project$View$Scene$Water$fewFlakes;
				}
			}(),
			function () {
				switch (kind) {
					case 0:
						return {
							R: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 0.8, 0.87),
							db: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 0.93, 0.95),
							dm: 0.55,
							X: 0.085,
							iM: time,
							iY: view
						};
					case 1:
						return {
							R: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.88, 0.4, 0.12),
							db: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.96, 0.72, 0.2),
							dm: 0.7,
							X: 0.11,
							iM: time,
							iY: view
						};
					default:
						return {
							R: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 1, 1),
							db: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.93, 0.97, 1),
							dm: 0.8,
							X: 0.055,
							iM: time,
							iY: view
						};
				}
			}());
	});
var $ianmackenzie$elm_3d_camera$Camera3d$eyePoint = function (camera) {
	return $ianmackenzie$elm_geometry$Frame3d$originPoint(
		$ianmackenzie$elm_3d_camera$Camera3d$frame(camera));
};
var $author$project$View$Scene$Models$fence = function () {
	var side = F3(
		function (squares, half, off) {
			var at = F2(
				function (k, n) {
					return (-half) + (((2 * half) * k) / n);
				});
			return $elm$core$List$concat(
				_List_fromArray(
					[
						A2(
						$elm$core$List$concatMap,
						function (k) {
							return A5(
								$author$project$View$Scene$Shape$stick,
								6,
								9,
								_Utils_Tuple2(0.045, 0.04),
								_Utils_Tuple3(
									A2(at, k, squares),
									-off,
									-0.75),
								_Utils_Tuple3(
									A2(at, k, squares),
									-off,
									0.5));
						},
						A2($elm$core$List$range, 0, squares - 1)),
						A2(
						$elm$core$List$concatMap,
						function (z) {
							return A5(
								$author$project$View$Scene$Shape$stick,
								3,
								21,
								_Utils_Tuple2(0.014, 0.014),
								_Utils_Tuple3(-half, -off, z),
								_Utils_Tuple3(half, -off, z));
						},
						_List_fromArray(
							[-0.12, 0.12, 0.38])),
						A2(
						$elm$core$List$concatMap,
						function (k) {
							var _v0 = _Utils_Tuple2(
								A2(at, k, 3 * squares),
								A2(at, k + 1, 3 * squares));
							var x = _v0.a;
							var x1 = _v0.b;
							return _Utils_ap(
								A5(
									$author$project$View$Scene$Shape$stick,
									3,
									21,
									_Utils_Tuple2(0.009, 0.009),
									_Utils_Tuple3(x, -off, -0.35),
									_Utils_Tuple3(x1, -off, 0.38)),
								A5(
									$author$project$View$Scene$Shape$stick,
									3,
									21,
									_Utils_Tuple2(0.009, 0.009),
									_Utils_Tuple3(x1, -off, -0.35),
									_Utils_Tuple3(x, -off, 0.38)));
						},
						A2($elm$core$List$range, 0, (3 * squares) - 1))
					]));
		});
	var halfWidth = ($author$project$Domain$Restoring$plotWidth / 2) - 0.06;
	var halfHeight = ($author$project$Domain$Restoring$plotHeight / 2) - 0.06;
	var _long = A3(side, $author$project$Domain$Restoring$plotWidth, halfWidth, halfHeight);
	var _short = A3(side, $author$project$Domain$Restoring$plotHeight, halfHeight, halfWidth);
	return $author$project$View$Scene$Models$unshaded(
		_List_fromArray(
			[
				_long,
				A2($author$project$View$Scene$Shape$turn, $elm$core$Basics$pi / 2, _short),
				A2($author$project$View$Scene$Shape$turn, $elm$core$Basics$pi, _long),
				A2($author$project$View$Scene$Shape$turn, (-$elm$core$Basics$pi) / 2, _short)
			]));
}();
var $author$project$View$PondScene$movedTo = F3(
	function (config, world, from) {
		return A2(
			$elm$core$Maybe$andThen,
			function (to) {
				return $elm$core$Result$toMaybe(
					A3($author$project$Domain$World$movedFence, from, to, world));
			},
			A2($elm$core$Maybe$andThen, $author$project$Domain$Pond$water, config.aL));
	});
var $author$project$View$PondScene$fence = F3(
	function (frame, config, world) {
		var middle = function (xs) {
			return $elm$core$List$sum(xs) / $elm$core$List$length(xs);
		};
		var _v0 = function () {
			var _v1 = config.o;
			if ((!_v1.$) && (_v1.a.$ === 1)) {
				var from = _v1.a.a;
				return _Utils_Tuple2(
					A2(
						$elm$core$Maybe$withDefault,
						world.ae,
						A3($author$project$View$PondScene$movedTo, config, world, from)),
					0.45);
			} else {
				return _Utils_Tuple2(world.ae, 0);
			}
		}();
		var cells = _v0.a;
		var z = _v0.b;
		var centers = A2(
			$elm$core$List$map,
			A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, $author$project$View$Scene$Ground$centerOf),
			cells);
		return $elm$core$List$isEmpty(cells) ? _List_Nil : _List_fromArray(
			[
				A3(
				$author$project$View$PondScene$put,
				frame,
				$author$project$View$Scene$Models$fence,
				{
					r: 0,
					X: 1,
					cm: middle(
						A2($elm$core$List$map, $elm$core$Tuple$first, centers)),
					cn: middle(
						A2($elm$core$List$map, $elm$core$Tuple$second, centers)),
					Z: z
				})
			]);
	});
var $elm$html$Html$Attributes$height = function (n) {
	return A2(
		_VirtualDom_attribute,
		'height',
		$elm$core$String$fromInt(n));
};
var $author$project$View$Scene$Models$beetle = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			0,
			0,
			0.07,
			A2(
				$author$project$View$Scene$Models$egg,
				30,
				_Utils_Tuple3(0.18, 0.11, 0.07))),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					14,
					_Utils_Tuple2(0.015, 0.01),
					_Utils_Tuple3(-0.02, 0.09 * s, 0.05),
					_Utils_Tuple3(-0.14, 0.24 * s, 0.03));
			})
		]));
var $author$project$View$Scene$Models$fish = F2(
	function (paint, fat) {
		return $elm$core$List$concat(
			_List_fromArray(
				[
					A4(
					$author$project$View$Scene$Shape$move,
					0,
					0,
					0.12,
					A2(
						$author$project$View$Scene$Models$egg,
						paint,
						_Utils_Tuple3(0.34, 0.1 * fat, 0.14 * fat))),
					A4(
					$author$project$View$Scene$Shape$move,
					-0.38,
					0,
					0.12,
					A2(
						$author$project$View$Scene$Models$egg,
						paint,
						_Utils_Tuple3(0.13, 0.02, 0.13 * fat))),
					A4(
					$author$project$View$Scene$Shape$move,
					-0.02,
					0,
					0.12 + (0.13 * fat),
					A2(
						$author$project$View$Scene$Models$egg,
						paint,
						_Utils_Tuple3(0.12, 0.015, 0.06))),
					$author$project$View$Scene$Models$both(
					function (s) {
						return A4(
							$author$project$View$Scene$Shape$move,
							0.08,
							(0.11 * fat) * s,
							0.09,
							A2(
								$author$project$View$Scene$Models$egg,
								paint,
								_Utils_Tuple3(0.08, 0.09, 0.012)));
					}),
					$author$project$View$Scene$Models$both(
					function (s) {
						return A4(
							$author$project$View$Scene$Shape$move,
							0.24,
							(0.065 * fat) * s,
							0.15,
							A2(
								$author$project$View$Scene$Shape$grow,
								0.022,
								A3($author$project$View$Scene$Shape$ball, 4, 3, 20)));
					})
				]));
	});
var $author$project$View$Scene$Models$carp = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A2($author$project$View$Scene$Models$fish, 27, 1.15),
			A4(
			$author$project$View$Scene$Shape$move,
			0.08,
			0,
			0.27,
			A2(
				$author$project$View$Scene$Models$egg,
				21,
				_Utils_Tuple3(0.1, 0.07, 0.03)))
		]));
var $author$project$View$Scene$Models$dragonfly = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A5(
			$author$project$View$Scene$Shape$stick,
			5,
			29,
			_Utils_Tuple2(0.022, 0.016),
			_Utils_Tuple3(0.05, 0, 0),
			_Utils_Tuple3(-0.36, 0, 0.02)),
			A4(
			$author$project$View$Scene$Shape$move,
			0.08,
			0,
			0.01,
			A2(
				$author$project$View$Scene$Models$egg,
				29,
				_Utils_Tuple3(0.08, 0.05, 0.05))),
			A4(
			$author$project$View$Scene$Shape$move,
			0.17,
			0,
			0.02,
			A2(
				$author$project$View$Scene$Models$egg,
				22,
				_Utils_Tuple3(0.045, 0.06, 0.045))),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0.09,
					0.23 * s,
					0.05,
					A2(
						$author$project$View$Scene$Shape$turn,
						0.15 * s,
						A2(
							$author$project$View$Scene$Models$egg,
							21,
							_Utils_Tuple3(0.055, 0.21, 0.006))));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A4(
					$author$project$View$Scene$Shape$move,
					0,
					0.21 * s,
					0.05,
					A2(
						$author$project$View$Scene$Shape$turn,
						(-0.2) * s,
						A2(
							$author$project$View$Scene$Models$egg,
							21,
							_Utils_Tuple3(0.055, 0.19, 0.006))));
			})
		]));
var $author$project$View$Scene$Models$funa = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A2($author$project$View$Scene$Models$fish, 25, 1)
		]));
var $author$project$View$Scene$Models$loach = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A2(
			$elm$core$List$concatMap,
			function (i) {
				var k = i;
				return A4(
					$author$project$View$Scene$Shape$move,
					0.24 - (0.09 * k),
					0.05 * $elm$core$Basics$sin(k * 1.3),
					0.06,
					A2(
						$author$project$View$Scene$Models$egg,
						28,
						_Utils_Tuple3(0.09, 0.05 - (0.004 * k), 0.05 - (0.004 * k))));
			},
			A2($elm$core$List$range, 0, 6))
		]));
var $author$project$View$Scene$Models$medaka = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A2(
			$author$project$View$Scene$Shape$grow,
			0.42,
			A2($author$project$View$Scene$Models$fish, 26, 0.8)),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.18,
			0.24,
			0.02,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.36,
				A2($author$project$View$Scene$Models$fish, 26, 0.8))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.28,
			-0.16,
			0,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.38,
				A2($author$project$View$Scene$Models$fish, 26, 0.8)))
		]));
var $author$project$View$Scene$Models$scorpion = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			0,
			0,
			0.05,
			A2(
				$author$project$View$Scene$Models$egg,
				4,
				_Utils_Tuple3(0.2, 0.07, 0.04))),
			A5(
			$author$project$View$Scene$Shape$stick,
			3,
			4,
			_Utils_Tuple2(0.012, 0.006),
			_Utils_Tuple3(-0.18, 0, 0.05),
			_Utils_Tuple3(-0.44, 0, 0.07)),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					4,
					_Utils_Tuple2(0.018, 0.012),
					_Utils_Tuple3(0.14, 0.05 * s, 0.05),
					_Utils_Tuple3(0.32, 0.13 * s, 0.08));
			}),
			$author$project$View$Scene$Models$both(
			function (s) {
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					4,
					_Utils_Tuple2(0.012, 0.008),
					_Utils_Tuple3(-0.02, 0.05 * s, 0.05),
					_Utils_Tuple3(-0.12, 0.22 * s, 0.01));
			})
		]));
var $author$project$View$Scene$Models$snail = $author$project$View$Scene$Models$unshaded(
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			0.03,
			0,
			0.03,
			A2(
				$author$project$View$Scene$Models$egg,
				28,
				_Utils_Tuple3(0.15, 0.055, 0.03))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.01,
			0,
			0.11,
			A2(
				$author$project$View$Scene$Shape$tilt,
				-0.9,
				A3(
					$author$project$View$Scene$Shape$lathe,
					8,
					31,
					_List_fromArray(
						[
							_Utils_Tuple3(0, -0.09, 0),
							_Utils_Tuple3(0.09, -0.05, 0.3),
							_Utils_Tuple3(0.1, 0, 0.6),
							_Utils_Tuple3(0.06, 0.1, 0.8),
							_Utils_Tuple3(0, 0.18, 1)
						]))))
		]));
var $author$project$View$PondScene$natives = F2(
	function (frame, world) {
		var wet = $elm$core$Array$fromList(
			A2(
				$elm$core$List$filter,
				function (t) {
					return (t.by - $author$project$Domain$World$drawdownNow(world)) > 0.15;
				},
				A2(
					$elm$core$List$map,
					$author$project$Domain$Pond$waterTile,
					$author$project$Domain$Pond$waterCells(world.k))));
		var tileFor = function (k) {
			return A2(
				$elm$core$Array$get,
				$elm$core$Basics$floor(
					$author$project$View$Scene$Palette$hash(k) * $elm$core$Array$length(wet)),
				wet);
		};
		var some = F4(
			function (species, each, most, draw) {
				return A2(
					$elm$core$List$filterMap,
					draw,
					A2(
						$elm$core$List$range,
						1,
						A2(
							$elm$core$Basics$min,
							most,
							$elm$core$Basics$ceiling(
								A2($author$project$Domain$Natives$get, species, world.ic) / each))));
			});
		var roam = F2(
			function (period, seed) {
				var t = (frame.dD / period) + $author$project$View$Scene$Palette$hash(seed * 5);
				var i = $elm$core$Basics$floor(t);
				var k = t - i;
				var e = (k * k) * (3 - (2 * k));
				return A3(
					$elm$core$Maybe$map2,
					F2(
						function (a, b) {
							var _v0 = _Utils_Tuple2(
								$author$project$View$Scene$Ground$centerOf(a),
								$author$project$View$Scene$Ground$centerOf(b));
							var _v1 = _v0.a;
							var ax = _v1.a;
							var ay = _v1.b;
							var _v2 = _v0.b;
							var bx = _v2.a;
							var by = _v2.b;
							var _v3 = _Utils_Tuple2(ax + ((bx - ax) * e), ay + ((by - ay) * e));
							var x = _v3.a;
							var y = _v3.b;
							return {
								r: A2($elm$core$Basics$atan2, by - ay, bx - ax) + (0.12 * $elm$core$Basics$sin((frame.iM * 5) + seed)),
								cm: x,
								cn: y
							};
						}),
					tileFor((seed * 1009) + (i * 37)),
					tileFor((seed * 1009) + ((i + 1) * 37)));
			});
		var swimmer = F6(
			function (model, salt, period, size, depthShown, k) {
				return A2(
					$elm$core$Maybe$map,
					function (p) {
						return A3(
							$author$project$View$PondScene$put,
							frame,
							model,
							{
								r: p.r,
								X: size,
								cm: p.cm,
								cn: p.cn,
								Z: A4($author$project$View$PondScene$swimZ, frame, depthShown, p.cm, p.cn)
							});
					},
					A2(roam, period, salt + k));
			});
		return $elm$core$List$concat(
			_List_fromArray(
				[
					A4(
					some,
					6,
					40,
					12,
					A5(swimmer, $author$project$View$Scene$Models$snail, 1700, 60, 1, 0.2)),
					A4(
					some,
					2,
					15,
					12,
					A5(swimmer, $author$project$View$Scene$Models$loach, 1300, 14, 1, 0.2)),
					A4(
					some,
					1,
					12,
					12,
					A5(swimmer, $author$project$View$Scene$Models$funa, 1200, 9, 0.85, 0.26)),
					A4(
					some,
					0,
					25,
					20,
					A5(swimmer, $author$project$View$Scene$Models$medaka, 1100, 7, 1, 0.18)),
					A4(
					some,
					4,
					4,
					10,
					A5(swimmer, $author$project$View$Scene$Models$scorpion, 1500, 24, 0.9, 0.12)),
					A4(
					some,
					3,
					2,
					10,
					A5(swimmer, $author$project$View$Scene$Models$beetle, 1400, 10, 1, 0.14)),
					A4(
					some,
					5,
					120,
					14,
					function (k) {
						return A2(
							$elm$core$Maybe$map,
							function (p) {
								return A3(
									$author$project$View$PondScene$put,
									frame,
									$author$project$View$Scene$Models$dragonfly,
									{
										r: p.r,
										X: 0.95,
										cm: p.cm + (0.4 * $elm$core$Basics$sin((frame.iM * 0.9) + k)),
										cn: p.cn + (0.3 * $elm$core$Basics$cos((frame.iM * 0.7) + k)),
										Z: (0.75 + (0.35 * $author$project$View$Scene$Palette$hash(k))) + (0.08 * $elm$core$Basics$sin((frame.iM * 3) + k))
									});
							},
							A2(roam, 5, 1600 + k));
					}),
					A2(
					$elm$core$List$filterMap,
					A5(swimmer, $author$project$View$Scene$Models$carp, 1900, 11, 1.35, 0.28),
					A2($elm$core$List$range, 1, world.ed))
				]));
	});
var $elm$svg$Svg$defs = $elm$svg$Svg$trustedNode('defs');
var $author$project$View$PondScene$dropMark = F3(
	function (corners, config, world) {
		var mark = F2(
			function (name, t) {
				return A2(
					$elm$svg$Svg$polygon,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$points(
							corners(t)),
							$elm$svg$Svg$Attributes$class(name)
						]),
					_List_Nil);
			});
		var plot = F2(
			function (result, over) {
				if (!result.$) {
					var cells = result.a;
					return A2(
						$elm$core$List$map,
						A2(
							$elm$core$Basics$composeR,
							$author$project$Domain$Pond$waterTile,
							mark('drop-ok')),
						cells);
				} else {
					return _List_fromArray(
						[
							A2(
							mark,
							'drop-ng',
							$author$project$Domain$Pond$tileAt(over))
						]);
				}
			});
		var _v0 = _Utils_Tuple2(config.o, config.aL);
		_v0$2:
		while (true) {
			if (!_v0.a.$) {
				if (!_v0.a.a.$) {
					if (!_v0.b.$) {
						var from = _v0.a.a.a;
						var over = _v0.b.a;
						var t = $author$project$Domain$Pond$tileAt(over);
						var ok = function (wc) {
							return (!A2($author$project$Domain$WaterDict$member, wc, world.iR)) && ((!A2($author$project$Domain$World$insideFence, wc, world)) && (!_Utils_eq(
								A2(
									$author$project$Domain$Pond$footing,
									$author$project$Domain$World$drawdownNow(world),
									t),
								$author$project$Domain$Pond$Exposed)));
						};
						if (_Utils_eq(
							$author$project$Domain$Pond$cellOf(from),
							over)) {
							return _List_Nil;
						} else {
							var _v1 = $author$project$Domain$Pond$water(over);
							if (!_v1.$) {
								var wc = _v1.a;
								return ok(wc) ? _List_fromArray(
									[
										A2(mark, 'drop-ok', t)
									]) : _List_fromArray(
									[
										A2(mark, 'drop-ng', t)
									]);
							} else {
								return _List_fromArray(
									[
										A2(mark, 'drop-ng', t)
									]);
							}
						}
					} else {
						break _v0$2;
					}
				} else {
					if (!_v0.b.$) {
						var from = _v0.a.a.a;
						var over = _v0.b.a;
						var _v2 = $author$project$Domain$Pond$water(over);
						if (!_v2.$) {
							var to = _v2.a;
							return A2(
								plot,
								A3($author$project$Domain$World$movedFence, from, to, world),
								over);
						} else {
							return _List_fromArray(
								[
									A2(
									mark,
									'drop-ng',
									$author$project$Domain$Pond$tileAt(over))
								]);
						}
					} else {
						break _v0$2;
					}
				}
			} else {
				break _v0$2;
			}
		}
		return _List_Nil;
	});
var $author$project$View$PondScene$f = function (v) {
	return $elm$core$String$fromFloat(
		$elm$core$Basics$round(v * 10) / 10);
};
var $elm$svg$Svg$Attributes$textAnchor = _VirtualDom_attribute('text-anchor');
var $elm$svg$Svg$text_ = $elm$svg$Svg$trustedNode('text');
var $elm$svg$Svg$Attributes$x = _VirtualDom_attribute('x');
var $elm$svg$Svg$Attributes$y = _VirtualDom_attribute('y');
var $author$project$View$PondScene$gains = F3(
	function (above, progress, world) {
		var shown = A2(
			$elm$core$List$filter,
			function (_v2) {
				var got = _v2.b;
				return got >= 0.5;
			},
			world.eq);
		var n = $elm$core$List$length(shown);
		return A2(
			$elm$core$List$filterMap,
			$elm$core$Basics$identity,
			A2(
				$elm$core$List$indexedMap,
				F2(
					function (i, _v0) {
						var c = _v0.a;
						var got = _v0.b;
						var since = (progress - ((0.4 * i) / n)) / 0.6;
						var _v1 = A2(
							above,
							$author$project$Domain$Pond$waterTile(c),
							1.0);
						var x = _v1.a;
						var y = _v1.b;
						return ((since >= 0) && (since < 1)) ? $elm$core$Maybe$Just(
							A2(
								$elm$svg$Svg$text_,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x(
										$author$project$View$PondScene$f(x)),
										$elm$svg$Svg$Attributes$y(
										$author$project$View$PondScene$f(y - (since * 12))),
										$elm$svg$Svg$Attributes$textAnchor('middle'),
										$elm$svg$Svg$Attributes$class('popup crew-gain'),
										$elm$svg$Svg$Attributes$opacity(
										$author$project$View$PondScene$f(
											A2($elm$core$Basics$min, 1, 2 * (1 - since))))
									]),
								_List_fromArray(
									[
										$elm$svg$Svg$text(
										'+' + $elm$core$String$fromInt(
											$elm$core$Basics$round(got)))
									]))) : $elm$core$Maybe$Nothing;
					}),
				shown));
	});
var $author$project$Domain$Pond$isWater = function (t) {
	return t.e8 === 2;
};
var $elm$svg$Svg$Events$onClick = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'click',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Events$onMouseDown = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'mousedown',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Events$onMouseOver = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'mouseover',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$svg$Svg$Events$onMouseUp = function (msg) {
	return A2(
		$elm$html$Html$Events$on,
		'mouseup',
		$elm$json$Json$Decode$succeed(msg));
};
var $elm$virtual_dom$VirtualDom$MayPreventDefault = function (a) {
	return {$: 2, a: a};
};
var $elm$html$Html$Events$preventDefaultOn = F2(
	function (event, decoder) {
		return A2(
			$elm$virtual_dom$VirtualDom$on,
			event,
			$elm$virtual_dom$VirtualDom$MayPreventDefault(decoder));
	});
var $elm$svg$Svg$Events$preventDefaultOn = $elm$html$Html$Events$preventDefaultOn;
var $author$project$View$PondScene$hitArea = F4(
	function (corners, config, world, t) {
		var movable = function () {
			var _v0 = t.fh;
			if (!_v0.$) {
				var wc = _v0.a;
				return (A2($author$project$Domain$WaterDict$member, wc, world.iR) && $author$project$Domain$World$trapsWorking(world)) || A2($author$project$Domain$World$insideFence, wc, world);
			} else {
				return false;
			}
		}();
		return A2(
			$elm$svg$Svg$polygon,
			_Utils_ap(
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$points(
						corners(t)),
						$elm$svg$Svg$Attributes$class(
						movable ? 'hit has-trap' : ($author$project$Domain$Pond$isWater(t) ? 'hit' : 'land')),
						$elm$svg$Svg$Events$onClick(
						config.ii(t.fx)),
						$elm$svg$Svg$Events$onMouseDown(
						config.il(t.fx)),
						$elm$svg$Svg$Events$onMouseUp(
						config.im(t.fx))
					]),
				_Utils_ap(
					(!_Utils_eq(config.o, $elm$core$Maybe$Nothing)) ? _List_fromArray(
						[
							$elm$svg$Svg$Events$onMouseOver(
							config.ij(
								$elm$core$Maybe$Just(t.fx)))
						]) : _List_Nil,
					movable ? _List_fromArray(
						[
							A2(
							$elm$svg$Svg$Events$preventDefaultOn,
							'touchstart',
							$elm$json$Json$Decode$succeed(
								_Utils_Tuple2(
									config.ir(t.fx),
									true)))
						]) : _List_Nil)),
			_List_Nil);
	});
var $elm$svg$Svg$Attributes$id = _VirtualDom_attribute('id');
var $elm$svg$Svg$Attributes$offset = _VirtualDom_attribute('offset');
var $author$project$Domain$World$plotCells = function (w) {
	return A2(
		$elm$core$List$filter,
		function (c) {
			return A2(
				$elm$core$List$any,
				function (p) {
					return A2($elm$core$List$member, c, p.aF);
				},
				$author$project$Domain$World$plots(w.k));
		},
		$author$project$Domain$Pond$waterCells(w.k));
};
var $author$project$View$PondScene$openPlots = F3(
	function (corners, config, world) {
		var _v0 = config.o;
		if ((!_v0.$) && (_v0.a.$ === 1)) {
			return A2(
				$elm$core$List$map,
				function (c) {
					return A2(
						$elm$svg$Svg$polygon,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$points(
								corners(
									$author$project$Domain$Pond$waterTile(c))),
								$elm$svg$Svg$Attributes$class('plot-open')
							]),
						_List_Nil);
				},
				$author$project$Domain$World$plotCells(world));
		} else {
			return _List_Nil;
		}
	});
var $author$project$View$PondScene$popup = F2(
	function (above, p) {
		var _v0 = A2(
			above,
			$author$project$Domain$Pond$tileAt(p.fx),
			0.5);
		var x = _v0.a;
		var y = _v0.b;
		return A2(
			$elm$svg$Svg$text_,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$x(
					$author$project$View$PondScene$f(x)),
					$elm$svg$Svg$Attributes$y(
					$author$project$View$PondScene$f(y - (p.J * 0.02))),
					$elm$svg$Svg$Attributes$textAnchor('middle'),
					$elm$svg$Svg$Attributes$class('popup'),
					$elm$svg$Svg$Attributes$opacity(
					$author$project$View$PondScene$f(
						A3($elm$core$Basics$clamp, 0, 1, 1 - (p.J / 1500))))
				]),
			_List_fromArray(
				[
					$elm$svg$Svg$text(p.am)
				]));
	});
var $elm$svg$Svg$radialGradient = $elm$svg$Svg$trustedNode('radialGradient');
var $elm$svg$Svg$ellipse = $elm$svg$Svg$trustedNode('ellipse');
var $elm$svg$Svg$Attributes$pointerEvents = _VirtualDom_attribute('pointer-events');
var $elm$svg$Svg$Attributes$rx = _VirtualDom_attribute('rx');
var $elm$svg$Svg$Attributes$ry = _VirtualDom_attribute('ry');
var $author$project$View$PondScene$ripple = F2(
	function (above, p) {
		var _v0 = A2(
			above,
			$author$project$Domain$Pond$tileAt(p.fx),
			0);
		var x = _v0.a;
		var y = _v0.b;
		var ring = function (delay) {
			var k = (p.J - delay) / 900;
			return ((k > 0) && (k < 1)) ? _List_fromArray(
				[
					A2(
					$elm$svg$Svg$ellipse,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx(
							$author$project$View$PondScene$f(x)),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondScene$f(y)),
							$elm$svg$Svg$Attributes$rx(
							$author$project$View$PondScene$f(6 + (30 * k))),
							$elm$svg$Svg$Attributes$ry(
							$author$project$View$PondScene$f((6 + (30 * k)) * 0.64)),
							$elm$svg$Svg$Attributes$fill('none'),
							$elm$svg$Svg$Attributes$stroke('#fff'),
							$elm$svg$Svg$Attributes$strokeWidth(
							$author$project$View$PondScene$f(3.2 * (1 - k))),
							$elm$svg$Svg$Attributes$opacity(
							$author$project$View$PondScene$f(1 - k)),
							$elm$svg$Svg$Attributes$pointerEvents('none')
						]),
					_List_Nil)
				]) : _List_Nil;
		};
		return A2(
			$elm$core$List$concatMap,
			ring,
			_List_fromArray(
				[0, 220, 440]));
	});
var $author$project$View$PondScene$stirred = F3(
	function (above, world, c) {
		var w = A2($author$project$Domain$World$wariness, c, world);
		var _v0 = A2(
			above,
			$author$project$Domain$Pond$waterTile(c),
			0);
		var x = _v0.a;
		var y = _v0.b;
		return (w < 0.95) ? $elm$core$Maybe$Just(
			A2(
				$elm$svg$Svg$ellipse,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$cx(
						$author$project$View$PondScene$f(x)),
						$elm$svg$Svg$Attributes$cy(
						$author$project$View$PondScene$f(y)),
						$elm$svg$Svg$Attributes$rx('24'),
						$elm$svg$Svg$Attributes$ry('16'),
						$elm$svg$Svg$Attributes$fill('url(#stirred)'),
						$elm$svg$Svg$Attributes$opacity(
						$author$project$View$PondScene$f(0.85 * (1 - w))),
						$elm$svg$Svg$Attributes$pointerEvents('none')
					]),
				_List_Nil)) : $elm$core$Maybe$Nothing;
	});
var $elm$svg$Svg$stop = $elm$svg$Svg$trustedNode('stop');
var $elm$svg$Svg$Attributes$stopColor = _VirtualDom_attribute('stop-color');
var $elm$svg$Svg$Attributes$stopOpacity = _VirtualDom_attribute('stop-opacity');
var $elm$svg$Svg$Attributes$style = _VirtualDom_attribute('style');
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$svg$Svg$Events$on = $elm$html$Html$Events$on;
var $author$project$View$PondScene$touchDragEvents = function (config) {
	var point = function (toMsg) {
		return A2(
			$elm$json$Json$Decode$map,
			function (m) {
				return _Utils_Tuple2(m, true);
			},
			A3(
				$elm$json$Json$Decode$map2,
				toMsg,
				A2(
					$elm$json$Json$Decode$at,
					_List_fromArray(
						['changedTouches', '0', 'pageX']),
					$elm$json$Json$Decode$float),
				A2(
					$elm$json$Json$Decode$at,
					_List_fromArray(
						['changedTouches', '0', 'pageY']),
					$elm$json$Json$Decode$float)));
	};
	var follow = _List_fromArray(
		[
			A2(
			$elm$svg$Svg$Events$preventDefaultOn,
			'touchmove',
			point(config.iq)),
			A2(
			$elm$svg$Svg$Events$preventDefaultOn,
			'touchend',
			point(config.ip)),
			A2(
			$elm$svg$Svg$Events$on,
			'touchcancel',
			$elm$json$Json$Decode$succeed(config.io))
		]);
	var _v0 = config.o;
	if (!_v0.$) {
		if (!_v0.a.$) {
			return follow;
		} else {
			return follow;
		}
	} else {
		return _List_Nil;
	}
};
var $author$project$View$PondScene$overlay = F3(
	function (frame, config, world) {
		var corners = function (t) {
			var _v2 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v2.a;
			var y = _v2.b;
			var z = A2(
				$elm$core$Basics$max,
				frame.aM,
				A3($author$project$View$Scene$Ground$height, world.k, x, y));
			return A2(
				$elm$core$String$join,
				' ',
				A2(
					$elm$core$List$map,
					function (_v4) {
						var sx = _v4.a;
						var sy = _v4.b;
						return $author$project$View$PondScene$f(sx) + (',' + $author$project$View$PondScene$f(sy));
					},
					A2(
						$elm$core$List$map,
						function (_v3) {
							var dx = _v3.a;
							var dy = _v3.b;
							return A4($author$project$View$PondScene$project, frame.cd, x + dx, y + dy, z);
						},
						_List_fromArray(
							[
								_Utils_Tuple2(-0.5, -0.5),
								_Utils_Tuple2(0.5, -0.5),
								_Utils_Tuple2(0.5, 0.5),
								_Utils_Tuple2(-0.5, 0.5)
							]))));
		};
		var above = F2(
			function (t, up) {
				var _v1 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v1.a;
				var y = _v1.b;
				return A4(
					$author$project$View$PondScene$project,
					frame.cd,
					x,
					y,
					A2(
						$elm$core$Basics$max,
						frame.aM,
						A3($author$project$View$Scene$Ground$height, world.k, x, y)) + up);
			});
		return A2(
			$elm$svg$Svg$svg,
			_Utils_ap(
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$viewBox(
						'0 0 ' + ($author$project$View$PondScene$f(frame.cd.aZ) + (' ' + $author$project$View$PondScene$f(frame.cd.bn)))),
						$elm$svg$Svg$Attributes$style(
						'--label:' + $author$project$View$PondScene$f(frame.cd.ep)),
						$elm$svg$Svg$Attributes$id('pond-svg'),
						$elm$svg$Svg$Attributes$class(
						function () {
							var _v0 = config.o;
							if (_v0.$ === 1) {
								return 'pond-svg';
							} else {
								return 'pond-svg dragging';
							}
						}())
					]),
				$author$project$View$PondScene$touchDragEvents(config)),
			_List_fromArray(
				[
					A2(
					$elm$svg$Svg$defs,
					_List_Nil,
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$radialGradient,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$id('stirred')
								]),
							_List_fromArray(
								[
									A2(
									$elm$svg$Svg$stop,
									_List_fromArray(
										[
											$elm$svg$Svg$Attributes$offset('30%'),
											$elm$svg$Svg$Attributes$stopColor('#7d6236'),
											$elm$svg$Svg$Attributes$stopOpacity('1')
										]),
									_List_Nil),
									A2(
									$elm$svg$Svg$stop,
									_List_fromArray(
										[
											$elm$svg$Svg$Attributes$offset('100%'),
											$elm$svg$Svg$Attributes$stopColor('#7d6236'),
											$elm$svg$Svg$Attributes$stopOpacity('0')
										]),
									_List_Nil)
								]))
						])),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$filterMap,
						A2($author$project$View$PondScene$stirred, above, world),
						$author$project$Domain$Pond$waterCells(world.k))),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						$author$project$View$PondScene$ripple(above),
						config.aw)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondScene$openPlots, corners, config, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						A3($author$project$View$PondScene$hitArea, corners, config, world),
						$author$project$Domain$Pond$allTiles(world.k))),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondScene$dropMark, corners, config, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondScene$gains, above, config.hr, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						$author$project$View$PondScene$popup(above),
						config.aw))
				]));
	});
var $author$project$View$Scene$Models$pads = F2(
	function (flowering, amount) {
		var flower = _Utils_ap(
			A2(
				$elm$core$List$concatMap,
				function (i) {
					return A2(
						$author$project$View$Scene$Shape$turn,
						(i * $elm$core$Basics$pi) / 3,
						A4(
							$author$project$View$Scene$Shape$move,
							0.07,
							0,
							0.05,
							A2(
								$author$project$View$Scene$Shape$tilt,
								-0.5,
								A4(
									$author$project$View$Scene$Shape$stretch,
									0.09,
									0.035,
									0.025,
									A3($author$project$View$Scene$Shape$ball, 5, 3, 38)))));
				},
				A2($elm$core$List$range, 0, 5)),
			A4(
				$author$project$View$Scene$Shape$move,
				0,
				0,
				0.05,
				A2(
					$author$project$View$Scene$Shape$grow,
					0.035,
					A3($author$project$View$Scene$Shape$ball, 5, 3, 16))));
		var pad = function (k) {
			var r = 0.11 + (0.08 * $author$project$View$Scene$Palette$hash(k * 31));
			var _v0 = _Utils_Tuple2(
				0.86 * ($author$project$View$Scene$Palette$hash((k * 23) + 60) - 0.5),
				0.86 * ($author$project$View$Scene$Palette$hash((k * 29) + 61) - 0.5));
			var x = _v0.a;
			var y = _v0.b;
			return _Utils_ap(
				A4(
					$author$project$View$Scene$Shape$move,
					x,
					y,
					0.004 * k,
					A4(
						$author$project$View$Scene$Shape$stretch,
						r,
						r,
						1,
						A3(
							$author$project$View$Scene$Shape$lathe,
							9,
							37,
							_List_fromArray(
								[
									_Utils_Tuple3(0.96, -0.01, 0.1),
									_Utils_Tuple3(1, 0.02, 0.45),
									_Utils_Tuple3(0, 0.028, 0.85)
								])))),
				(flowering && (A2($elm$core$Basics$modBy, 9, k) === 2)) ? A4($author$project$View$Scene$Shape$move, x, y, 0.03, flower) : _List_Nil);
		};
		return $author$project$View$Scene$Models$unshaded(
			A2(
				$elm$core$List$map,
				pad,
				A2($elm$core$List$range, 1, amount * 3)));
	});
var $author$project$View$PondScene$floweringPads = A2(
	$elm$core$Array$initialize,
	4,
	function (i) {
		return A2($author$project$View$Scene$Models$pads, true, i + 1);
	});
var $author$project$View$PondScene$padModels = A2(
	$elm$core$Array$initialize,
	4,
	function (i) {
		return A2($author$project$View$Scene$Models$pads, false, i + 1);
	});
var $author$project$View$Scene$Models$weeds = function (amount) {
	return $author$project$View$Scene$Models$unshaded(
		A2(
			$elm$core$List$map,
			function (k) {
				var lean = 0.25 * ($author$project$View$Scene$Palette$hash(k * 13) - 0.5);
				var _v0 = _Utils_Tuple2(
					$author$project$View$Scene$Palette$hash((k * 7) + 400) - 0.5,
					$author$project$View$Scene$Palette$hash((k * 11) + 500) - 0.5);
				var x = _v0.a;
				var y = _v0.b;
				return A5(
					$author$project$View$Scene$Shape$stick,
					4,
					36,
					_Utils_Tuple2(0.045, 0.012),
					_Utils_Tuple3(x * 0.9, y * 0.9, 0),
					_Utils_Tuple3(
						(x * 0.9) + lean,
						(y * 0.9) + lean,
						0.55 + (0.45 * $author$project$View$Scene$Palette$hash(k * 3))));
			},
			A2($elm$core$List$range, 1, amount * 3)));
};
var $author$project$View$PondScene$weedModels = A2(
	$elm$core$Array$initialize,
	4,
	function (i) {
		return $author$project$View$Scene$Models$weeds(i + 1);
	});
var $author$project$View$PondScene$plants = F2(
	function (frame, world) {
		return A2(
			$elm$core$List$concatMap,
			function (c) {
				var t = $author$project$Domain$Pond$waterTile(c);
				var amount = $elm$core$Basics$round(
					A2($author$project$Domain$World$patchAt, c, world).eT * 4);
				var _v0 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v0.a;
				var y = _v0.b;
				var heading = (($elm$core$Basics$floor(
					4 * $author$project$View$Scene$Palette$hash(t.gN * 7)) * $elm$core$Basics$pi) / 2) + (0.12 * $elm$core$Basics$sin((frame.iM * 0.5) + x));
				var bed = A3($author$project$View$Scene$Ground$height, world.k, x, y);
				var draw = F3(
					function (models, z, size) {
						return A2(
							$elm$core$Maybe$map,
							function (m) {
								return A3(
									$author$project$View$PondScene$put,
									frame,
									m,
									{r: heading, X: size, cm: x, cn: y, Z: z});
							},
							A2(
								$elm$core$Array$get,
								A2($elm$core$Basics$min, 4, amount) - 1,
								models));
					});
				return (amount < 1) ? _List_Nil : A2(
					$elm$core$List$filterMap,
					$elm$core$Basics$identity,
					_List_fromArray(
						[
							A3(
							draw,
							$author$project$View$PondScene$weedModels,
							bed,
							A3($elm$core$Basics$clamp, 0.3, 1.1, 0.3 + (0.75 * (frame.aM - bed)))),
							((t.by < 1.1) && ($author$project$View$Scene$Palette$hash(t.gN * 83) < 0.5)) ? A3(
							draw,
							(frame.dS === 1) ? $author$project$View$PondScene$floweringPads : $author$project$View$PondScene$padModels,
							A2(
								$elm$core$Basics$max,
								bed + 0.03,
								(frame.aM + 0.012) + (0.006 * $elm$core$Basics$sin((frame.iM * 1.2) + (x * 2)))),
							1) : $elm$core$Maybe$Nothing
						]));
			},
			$author$project$Domain$Pond$waterCells(world.k));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Light$CastsShadows = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$Light$castsShadows = function (flag) {
	return flag;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Chromaticity = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$Light$chromaticity = function (xy) {
	return xy;
};
var $ianmackenzie$elm_units$Temperature$inKelvins = function (_v0) {
	var numKelvins = _v0;
	return numKelvins;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$colorTemperature = function (temperature) {
	var t = A3(
		$elm$core$Basics$clamp,
		1667,
		25000,
		$ianmackenzie$elm_units$Temperature$inKelvins(temperature));
	var x = (t <= 4000) ? ((((((-0.2661239) * 1.0e9) / ((t * t) * t)) - ((0.2343589 * 1.0e6) / (t * t))) + ((0.8776956 * 1.0e3) / t)) + 0.17991) : ((((((-3.0258469) * 1.0e9) / ((t * t) * t)) + ((2.1070379 * 1.0e6) / (t * t))) + ((0.2226347 * 1.0e3) / t)) + 0.24039);
	var y = (t <= 2222) ? (((((-1.1063814) * ((x * x) * x)) - (1.3481102 * (x * x))) + (2.18555832 * x)) - 0.20219683) : ((t <= 4000) ? (((((-0.9549476) * ((x * x) * x)) - (1.37418593 * (x * x))) + (2.09137015 * x)) - 0.16748867) : ((((3.081758 * ((x * x) * x)) - (5.8733867 * (x * x))) + (3.75112997 * x)) - 0.37001483));
	return $ianmackenzie$elm_3d_scene$Scene3d$Light$chromaticity(
		{cm: x, cn: y});
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight = $ianmackenzie$elm_3d_scene$Scene3d$Light$chromaticity(
	{cm: 0.31271, cn: 0.32902});
var $ianmackenzie$elm_units$Angle$degrees = function (numDegrees) {
	return $ianmackenzie$elm_units$Angle$radians($elm$core$Basics$pi * (numDegrees / 180));
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Light = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$CieXyz = F4(
	function (a, b, c, d) {
		return {$: 0, a: a, b: b, c: c, d: d};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToCieXyz = F2(
	function (_v0, _v1) {
		var intensity = _v0;
		var x = _v1.cm;
		var y = _v1.cn;
		return A4($ianmackenzie$elm_3d_scene$Scene3d$Types$CieXyz, (intensity * x) / y, intensity, (intensity * ((1 - x) - y)) / y, 1);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$cieXyzToLinearRgb = function (_v0) {
	var bigX = _v0.a;
	var bigY = _v0.b;
	var bigZ = _v0.c;
	var a = _v0.d;
	return A4($elm_explorations$linear_algebra$Math$Vector4$vec4, ((3.2406 * bigX) - (1.5372 * bigY)) - (0.4986 * bigZ), (((-0.9689) * bigX) + (1.8758 * bigY)) + (0.0415 * bigZ), ((0.0557 * bigX) - (0.204 * bigY)) + (1.057 * bigZ), a);
};
var $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb = F2(
	function (intensity, chromaticity) {
		return $ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$cieXyzToLinearRgb(
			A2($ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToCieXyz, intensity, chromaticity));
	});
var $elm_explorations$linear_algebra$Math$Vector4$getX = _MJS_v4getX;
var $elm_explorations$linear_algebra$Math$Vector4$getY = _MJS_v4getY;
var $elm_explorations$linear_algebra$Math$Vector4$getZ = _MJS_v4getZ;
var $ianmackenzie$elm_3d_scene$Scene3d$Light$directional = F2(
	function (_v0, light) {
		var shadowFlag = _v0;
		var _v1 = $ianmackenzie$elm_geometry$Direction3d$unwrap(light.hu);
		var x = _v1.cm;
		var y = _v1.cn;
		var z = _v1.Z;
		var _v2 = A2($ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb, light.eo, light.ef);
		var rgb = _v2;
		return {
			c8: $elm_explorations$linear_algebra$Math$Vector4$getZ(rgb),
			hk: shadowFlag,
			$7: $elm_explorations$linear_algebra$Math$Vector4$getY(rgb),
			eS: 0,
			dN: $elm_explorations$linear_algebra$Math$Vector4$getX(rgb),
			fa: 1,
			cm: -x,
			cn: -y,
			Z: -z
		};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Exposure = $elm$core$Basics$identity;
var $ianmackenzie$elm_units$Luminance$nits = function (numNits) {
	return numNits;
};
var $ianmackenzie$elm_3d_scene$Scene3d$exposureValue = function (ev100) {
	return $ianmackenzie$elm_units$Luminance$nits(
		1.2 * A2($elm$core$Basics$pow, 2, ev100));
};
var $ianmackenzie$elm_units$Temperature$Temperature = $elm$core$Basics$identity;
var $ianmackenzie$elm_units$Temperature$kelvins = function (numKelvins) {
	return numKelvins;
};
var $ianmackenzie$elm_units$Illuminance$lux = function (numLux) {
	return numLux;
};
var $ianmackenzie$elm_geometry$Direction3d$negativeZ = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cm: 0, cn: 0, Z: -1});
var $ianmackenzie$elm_3d_scene$Scene3d$NoToneMapping = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$noToneMapping = $ianmackenzie$elm_3d_scene$Scene3d$NoToneMapping;
var $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled = {c8: 0, hk: false, $7: 0, eS: 0, dN: 0, fa: 0, cm: 0, cn: 0, Z: 0};
var $ianmackenzie$elm_units$Illuminance$inLux = function (_v0) {
	var numLux = _v0;
	return numLux;
};
var $ianmackenzie$elm_geometry$Direction3d$reverse = function (_v0) {
	var d = _v0;
	return {cm: -d.cm, cn: -d.cn, Z: -d.Z};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$soft = function (light) {
	soft:
	while (true) {
		if (_Utils_eq(light.h_, $ianmackenzie$elm_units$Quantity$zero) && _Utils_eq(light.h$, $ianmackenzie$elm_units$Quantity$zero)) {
			return $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled;
		} else {
			if (A2(
				$ianmackenzie$elm_units$Quantity$greaterThan,
				$ianmackenzie$elm_units$Quantity$abs(light.h_),
				$ianmackenzie$elm_units$Quantity$abs(light.h$))) {
				var $temp$light = {
					ef: light.ef,
					h_: light.h$,
					h$: light.h_,
					fe: $ianmackenzie$elm_geometry$Direction3d$reverse(light.fe)
				};
				light = $temp$light;
				continue soft;
			} else {
				var nitsBelow = $elm$core$Basics$abs(
					$ianmackenzie$elm_units$Illuminance$inLux(light.h$) / $elm$core$Basics$pi);
				var nitsAbove = $elm$core$Basics$abs(
					$ianmackenzie$elm_units$Illuminance$inLux(light.h_) / $elm$core$Basics$pi);
				var _v0 = $ianmackenzie$elm_geometry$Direction3d$unwrap(light.fe);
				var x = _v0.cm;
				var y = _v0.cn;
				var z = _v0.Z;
				var _v1 = A2(
					$ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb,
					$ianmackenzie$elm_units$Quantity$float(1),
					light.ef);
				var rgb = _v1;
				return {
					c8: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getZ(rgb),
					hk: false,
					$7: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getY(rgb),
					eS: nitsBelow / nitsAbove,
					dN: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getX(rgb),
					fa: 3,
					cm: x,
					cn: y,
					Z: z
				};
			}
		}
	}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$overhead = function (_arguments) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Light$soft(
		{ef: _arguments.ef, h_: _arguments.eo, h$: $ianmackenzie$elm_units$Quantity$zero, fe: _arguments.fe});
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$skylight = $ianmackenzie$elm_3d_scene$Scene3d$Light$colorTemperature(
	$ianmackenzie$elm_units$Temperature$kelvins(12000));
var $ianmackenzie$elm_3d_scene$Scene3d$MultiplePasses = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$SingleUnshadowedPass = function (a) {
	return {$: 0, a: a};
};
var $ianmackenzie$elm_3d_scene$Scene3d$eraseLight = function (_v0) {
	var light = _v0;
	return light;
};
var $ianmackenzie$elm_3d_scene$Scene3d$lightCastsShadows = function (_v0) {
	var properties = _v0;
	return properties.hk;
};
var $ianmackenzie$elm_3d_scene$Scene3d$lightPair = F2(
	function (_v0, _v1) {
		var first = _v0;
		var second = _v1;
		return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
			{f0: first.cm, f1: first.dN, f2: second.cm, f3: second.dN, f4: first.cn, f5: first.$7, f6: second.cn, f7: second.$7, f8: first.Z, f9: first.c8, ga: second.Z, gb: second.c8, gc: first.fa, gd: first.eS, ge: second.fa, gf: second.eS});
	});
var $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled = _Utils_Tuple2(
	{
		cH: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dw: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dx: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dy: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled)
	},
	A4($elm_explorations$linear_algebra$Math$Vector4$vec4, 0, 0, 0, 0));
var $ianmackenzie$elm_3d_scene$Scene3d$noLights = $ianmackenzie$elm_3d_scene$Scene3d$SingleUnshadowedPass($ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled.a);
var $ianmackenzie$elm_3d_scene$Scene3d$singleLight = function (_v0) {
	var light = _v0;
	return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
		{f0: light.cm, f1: light.dN, f2: 0, f3: 0, f4: light.cn, f5: light.$7, f6: 0, f7: 0, f8: light.Z, f9: light.c8, ga: 0, gb: 0, gc: light.fa, gd: light.eS, ge: 0, gf: 0});
};
var $ianmackenzie$elm_3d_scene$Scene3d$eightLights = F8(
	function (first, second, third, fourth, fifth, sixth, seventh, eigth) {
		var _v0 = A2(
			$elm$core$List$partition,
			$ianmackenzie$elm_3d_scene$Scene3d$lightCastsShadows,
			_List_fromArray(
				[
					$ianmackenzie$elm_3d_scene$Scene3d$eraseLight(first),
					$ianmackenzie$elm_3d_scene$Scene3d$eraseLight(second),
					$ianmackenzie$elm_3d_scene$Scene3d$eraseLight(third),
					$ianmackenzie$elm_3d_scene$Scene3d$eraseLight(fourth)
				]));
		var enabledShadowCasters = _v0.a;
		var disabledShadowCasters = _v0.b;
		if (!enabledShadowCasters.b) {
			return $ianmackenzie$elm_3d_scene$Scene3d$SingleUnshadowedPass(
				{
					cH: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, first, second),
					dw: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, third, fourth),
					dx: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, fifth, sixth),
					dy: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, seventh, eigth)
				});
		} else {
			var sortedLights = _Utils_ap(enabledShadowCasters, disabledShadowCasters);
			if ((((sortedLights.b && sortedLights.b.b) && sortedLights.b.b.b) && sortedLights.b.b.b.b) && (!sortedLights.b.b.b.b.b)) {
				var light0 = sortedLights.a;
				var _v3 = sortedLights.b;
				var light1 = _v3.a;
				var _v4 = _v3.b;
				var light2 = _v4.a;
				var _v5 = _v4.b;
				var light3 = _v5.a;
				return A2(
					$ianmackenzie$elm_3d_scene$Scene3d$MultiplePasses,
					A2($elm$core$List$map, $ianmackenzie$elm_3d_scene$Scene3d$singleLight, enabledShadowCasters),
					{
						cH: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, light0, light1),
						dw: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, light2, light3),
						dx: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, fifth, sixth),
						dy: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, seventh, eigth)
					});
			} else {
				return $ianmackenzie$elm_3d_scene$Scene3d$noLights;
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$threeLights = F3(
	function (first, second, third) {
		return A8($ianmackenzie$elm_3d_scene$Scene3d$eightLights, first, second, third, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled = A4($elm_explorations$linear_algebra$Math$Vector4$vec4, 1, 1, 1, 1);
var $ianmackenzie$elm_3d_scene$Scene3d$call = F3(
	function (renderPasses, lights, settings) {
		return A2(
			$elm$core$List$map,
			function (renderPass) {
				return A2(renderPass, lights, settings);
			},
			renderPasses);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$modelMatrix = function (transformation) {
	return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
		{f0: transformation.y, f1: transformation.B, f2: transformation.E, f3: transformation.N, f4: transformation.z, f5: transformation.C, f6: transformation.F, f7: transformation.O, f8: transformation.A, f9: transformation.D, ga: transformation.G, gb: transformation.P, gc: 0, gd: 0, ge: 0, gf: 1});
};
var $ianmackenzie$elm_3d_scene$Scene3d$createRenderPass = F5(
	function (sceneProperties, viewMatrix, projectionMatrix, transformation, drawFunction) {
		var normalSign = transformation.fT ? 1 : (-1);
		var modelScale = A4($elm_explorations$linear_algebra$Math$Vector4$vec4, transformation.dR, transformation.dR, transformation.dR, normalSign);
		return A6(
			drawFunction,
			sceneProperties,
			modelScale,
			$ianmackenzie$elm_3d_scene$Scene3d$Transformation$modelMatrix(transformation),
			transformation.fT,
			viewMatrix,
			projectionMatrix);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$collectRenderPasses = F6(
	function (sceneProperties, viewMatrix, projectionMatrix, currentTransformation, node, accumulated) {
		collectRenderPasses:
		while (true) {
			switch (node.$) {
				case 0:
					return accumulated;
				case 6:
					var transformation = node.a;
					var childNode = node.b;
					var $temp$sceneProperties = sceneProperties,
						$temp$viewMatrix = viewMatrix,
						$temp$projectionMatrix = projectionMatrix,
						$temp$currentTransformation = A2($ianmackenzie$elm_3d_scene$Scene3d$Transformation$compose, transformation, currentTransformation),
						$temp$node = childNode,
						$temp$accumulated = accumulated;
					sceneProperties = $temp$sceneProperties;
					viewMatrix = $temp$viewMatrix;
					projectionMatrix = $temp$projectionMatrix;
					currentTransformation = $temp$currentTransformation;
					node = $temp$node;
					accumulated = $temp$accumulated;
					continue collectRenderPasses;
				case 1:
					var meshDrawFunction = node.b;
					var updatedMeshes = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, meshDrawFunction),
						accumulated.M);
					return {M: updatedMeshes, eU: accumulated.eU, W: accumulated.W, p: accumulated.p};
				case 2:
					var meshDrawFunction = node.b;
					var updatedMeshes = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, meshDrawFunction),
						accumulated.p);
					return {M: accumulated.M, eU: accumulated.eU, W: accumulated.W, p: updatedMeshes};
				case 4:
					var pointDrawFunction = node.b;
					var updatedPoints = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, pointDrawFunction),
						accumulated.eU);
					return {M: accumulated.M, eU: updatedPoints, W: accumulated.W, p: accumulated.p};
				case 3:
					var shadowDrawFunction = node.a;
					var updatedShadows = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, shadowDrawFunction),
						accumulated.W);
					return {M: accumulated.M, eU: accumulated.eU, W: updatedShadows, p: accumulated.p};
				default:
					var childNodes = node.a;
					return A3(
						$elm$core$List$foldl,
						A4($ianmackenzie$elm_3d_scene$Scene3d$collectRenderPasses, sceneProperties, viewMatrix, projectionMatrix, currentTransformation),
						accumulated,
						childNodes);
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$sceneDiameter = function (viewBounds) {
	var _v0 = $ianmackenzie$elm_geometry$BoundingBox3d$dimensions(viewBounds);
	var xDimension = _v0.a;
	var yDimension = _v0.b;
	var zDimension = _v0.c;
	return $ianmackenzie$elm_geometry$Vector3d$length(
		A3($ianmackenzie$elm_geometry$Vector3d$xyz, xDimension, yDimension, zDimension));
};
var $ianmackenzie$elm_3d_scene$Scene3d$computeClipDepths = F2(
	function (givenClipDepth, viewBounds) {
		var nearClipDepth = A2(
			$ianmackenzie$elm_units$Quantity$multiplyBy,
			0.99,
			A2(
				$ianmackenzie$elm_units$Quantity$max,
				$ianmackenzie$elm_units$Quantity$abs(givenClipDepth),
				$ianmackenzie$elm_units$Quantity$negate(
					$ianmackenzie$elm_geometry$BoundingBox3d$maxZ(viewBounds))));
		var farClipDepth = A2(
			$ianmackenzie$elm_units$Quantity$multiplyBy,
			1.01,
			A2(
				$ianmackenzie$elm_units$Quantity$plus,
				$ianmackenzie$elm_3d_scene$Scene3d$sceneDiameter(viewBounds),
				$ianmackenzie$elm_units$Quantity$negate(
					$ianmackenzie$elm_geometry$BoundingBox3d$minZ(viewBounds))));
		return _Utils_Tuple2(nearClipDepth, farClipDepth);
	});
var $elm_explorations$webgl$WebGL$Internal$ColorMask = F4(
	function (a, b, c, d) {
		return {$: 4, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$webgl$WebGL$Settings$colorMask = $elm_explorations$webgl$WebGL$Internal$ColorMask;
var $elm_explorations$webgl$WebGL$Settings$DepthTest$greaterOrEqual = function (_v0) {
	var write = _v0.i0;
	var near = _v0.id;
	var far = _v0.hG;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 518, write, near, far);
};
var $elm_explorations$webgl$WebGL$Internal$PolygonOffset = F2(
	function (a, b) {
		return {$: 6, a: a, b: b};
	});
var $elm_explorations$webgl$WebGL$Settings$polygonOffset = $elm_explorations$webgl$WebGL$Internal$PolygonOffset;
var $ianmackenzie$elm_3d_scene$Scene3d$createShadowStencil = _List_fromArray(
	[
		$elm_explorations$webgl$WebGL$Settings$DepthTest$greaterOrEqual(
		{hG: 1, id: 0, i0: false}),
		A4($elm_explorations$webgl$WebGL$Settings$colorMask, false, false, false, false),
		A2($elm_explorations$webgl$WebGL$Settings$polygonOffset, 0.0, 1.0)
	]);
var $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount = 8;
var $ianmackenzie$elm_3d_scene$Scene3d$lowerFourBits = 15;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$replace = 7681;
var $ianmackenzie$elm_3d_scene$Scene3d$dummyFragmentShader = {
	src: '\n        precision lowp float;\n\n        void main() {\n            gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);\n        }\n    ',
	attributes: {},
	uniforms: {}
};
var $elm_explorations$webgl$WebGL$Mesh1 = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm_explorations$webgl$WebGL$triangleStrip = $elm_explorations$webgl$WebGL$Mesh1(
	{fG: 1, fS: 0, gp: 5});
var $ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadMesh = $elm_explorations$webgl$WebGL$triangleStrip(
	_List_fromArray(
		[
			{
			iv: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, -1, -1)
		},
			{
			iv: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, 1, -1)
		},
			{
			iv: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, -1, 1)
		},
			{
			iv: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, 1, 1)
		}
		]));
var $ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadVertexShader = {
	src: '\n        precision lowp float;\n\n        attribute vec2 position;\n\n        void main() {\n            gl_Position = vec4(position, 0.0, 1.0);\n        }\n    ',
	attributes: {position: 'iv'},
	uniforms: {}
};
var $elm_explorations$webgl$WebGL$Settings$StencilTest$test = function (stencilTest) {
	return A3(
		$elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate,
		{eB: stencilTest.eB, eY: stencilTest.eY, fm: stencilTest.fm},
		{cy: stencilTest.cy, cV: stencilTest.cV, c1: stencilTest.c1, c2: stencilTest.c2},
		{cy: stencilTest.cy, cV: stencilTest.cV, c1: stencilTest.c1, c2: stencilTest.c2});
};
var $ianmackenzie$elm_3d_scene$Scene3d$updateStencil = function (test) {
	return A5(
		$elm_explorations$webgl$WebGL$entityWith,
		_List_fromArray(
			[
				$elm_explorations$webgl$WebGL$Settings$StencilTest$test(test),
				A4($elm_explorations$webgl$WebGL$Settings$colorMask, false, false, false, false)
			]),
		$ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadVertexShader,
		$ianmackenzie$elm_3d_scene$Scene3d$dummyFragmentShader,
		$ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadMesh,
		{});
};
var $ianmackenzie$elm_3d_scene$Scene3d$resetStencil = $ianmackenzie$elm_3d_scene$Scene3d$updateStencil(
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, eB: 0, eY: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, fm: $ianmackenzie$elm_3d_scene$Scene3d$lowerFourBits, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace});
var $elm_explorations$webgl$WebGL$Settings$StencilTest$greater = 516;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$invert = 5386;
var $ianmackenzie$elm_3d_scene$Scene3d$singleLightMask = function (index) {
	return A2($elm$core$Basics$pow, 2, index + 4);
};
var $ianmackenzie$elm_3d_scene$Scene3d$storeStencilValue = function (lightIndex) {
	return $ianmackenzie$elm_3d_scene$Scene3d$updateStencil(
		{
			cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep,
			eB: $ianmackenzie$elm_3d_scene$Scene3d$lowerFourBits,
			eY: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount,
			cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$greater,
			fm: $ianmackenzie$elm_3d_scene$Scene3d$singleLightMask(lightIndex),
			c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$invert,
			c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$invert
		});
};
var $ianmackenzie$elm_3d_scene$Scene3d$createShadow = F3(
	function (shadowRenderPasses, lightIndex, lightMatrix) {
		return $elm$core$List$concat(
			_List_fromArray(
				[
					A3($ianmackenzie$elm_3d_scene$Scene3d$call, shadowRenderPasses, lightMatrix, $ianmackenzie$elm_3d_scene$Scene3d$createShadowStencil),
					_List_fromArray(
					[
						$ianmackenzie$elm_3d_scene$Scene3d$storeStencilValue(lightIndex),
						$ianmackenzie$elm_3d_scene$Scene3d$resetStencil
					])
				]));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$createShadows = F2(
	function (shadowRenderPasses, shadowCasters) {
		return $elm$core$List$concat(
			A2(
				$elm$core$List$indexedMap,
				$ianmackenzie$elm_3d_scene$Scene3d$createShadow(shadowRenderPasses),
				shadowCasters));
	});
var $elm_explorations$webgl$WebGL$Internal$SampleAlphaToCoverage = {$: 8};
var $elm_explorations$webgl$WebGL$Settings$sampleAlphaToCoverage = $elm_explorations$webgl$WebGL$Internal$SampleAlphaToCoverage;
var $ianmackenzie$elm_3d_scene$Scene3d$blendSettings = _List_fromArray(
	[
		A2($elm_explorations$webgl$WebGL$Settings$Blend$add, $elm_explorations$webgl$WebGL$Settings$Blend$one, $elm_explorations$webgl$WebGL$Settings$Blend$oneMinusSrcAlpha),
		$elm_explorations$webgl$WebGL$Settings$sampleAlphaToCoverage
	]);
var $elm_explorations$webgl$WebGL$Settings$DepthTest$less = function (_v0) {
	var write = _v0.i0;
	var near = _v0.id;
	var far = _v0.hG;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 513, write, near, far);
};
var $elm_explorations$webgl$WebGL$Settings$DepthTest$default = $elm_explorations$webgl$WebGL$Settings$DepthTest$less(
	{hG: 1, id: 0, i0: true});
var $ianmackenzie$elm_3d_scene$Scene3d$drawNormally = A2($elm$core$List$cons, $elm_explorations$webgl$WebGL$Settings$DepthTest$default, $ianmackenzie$elm_3d_scene$Scene3d$blendSettings);
var $elm_explorations$webgl$WebGL$Settings$StencilTest$equal = 514;
var $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits = 240;
var $ianmackenzie$elm_3d_scene$Scene3d$drawOutsideStencil = A2(
	$elm$core$List$cons,
	$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
		{hG: 1, id: 0, i0: true}),
	A2(
		$elm$core$List$cons,
		$elm_explorations$webgl$WebGL$Settings$StencilTest$test(
			{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, eB: $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits, eY: 0, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$equal, fm: 0, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep}),
		$ianmackenzie$elm_3d_scene$Scene3d$blendSettings));
var $elm_explorations$webgl$WebGL$Settings$DepthTest$equal = function (_v0) {
	var write = _v0.i0;
	var near = _v0.id;
	var far = _v0.hG;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 514, write, near, far);
};
var $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual = A2(
	$elm$core$List$cons,
	$elm_explorations$webgl$WebGL$Settings$DepthTest$equal(
		{hG: 1, id: 0, i0: true}),
	$ianmackenzie$elm_3d_scene$Scene3d$blendSettings);
var $ianmackenzie$elm_geometry$Frame3d$unsafe = function (properties) {
	return properties;
};
var $ianmackenzie$elm_geometry$Point3d$unsafe = function (givenCoordinates) {
	return givenCoordinates;
};
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$placementFrame = function (transformation) {
	return $ianmackenzie$elm_geometry$Frame3d$unsafe(
		{
			gv: $ianmackenzie$elm_geometry$Point3d$unsafe(
				{cm: transformation.N, cn: transformation.O, Z: transformation.P}),
			hb: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cm: transformation.y, cn: transformation.z, Z: transformation.A}),
			hc: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cm: transformation.B, cn: transformation.C, Z: transformation.D}),
			i9: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cm: transformation.E, cn: transformation.F, Z: transformation.G})
		});
};
var $ianmackenzie$elm_geometry$BoundingBox3d$union = F2(
	function (firstBox, secondBox) {
		var _v0 = secondBox;
		var b2 = _v0;
		var _v1 = firstBox;
		var b1 = _v1;
		return {
			gh: A2($elm$core$Basics$max, b1.gh, b2.gh),
			gi: A2($elm$core$Basics$max, b1.gi, b2.gi),
			gj: A2($elm$core$Basics$max, b1.gj, b2.gj),
			gk: A2($elm$core$Basics$min, b1.gk, b2.gk),
			gl: A2($elm$core$Basics$min, b1.gl, b2.gl),
			gm: A2($elm$core$Basics$min, b1.gm, b2.gm)
		};
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$withDimensions = F2(
	function (givenDimensions, givenCenterPoint) {
		var _v0 = givenCenterPoint;
		var x = _v0.cm;
		var y = _v0.cn;
		var z = _v0.Z;
		var _v1 = givenDimensions;
		var dx = _v1.a;
		var dy = _v1.b;
		var dz = _v1.c;
		var halfDx = $elm$core$Basics$abs(dx) / 2;
		var halfDy = $elm$core$Basics$abs(dy) / 2;
		var halfDz = $elm$core$Basics$abs(dz) / 2;
		return {gh: x + halfDx, gi: y + halfDy, gj: z + halfDz, gk: x - halfDx, gl: y - halfDy, gm: z - halfDz};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$updateViewBounds = F4(
	function (viewFrame, scale, modelBounds, current) {
		var originalCenter = modelBounds.hl;
		var modelZDimension = (2 * modelBounds.hR) * scale;
		var modelYDimension = (2 * modelBounds.hQ) * scale;
		var modelXDimension = (2 * modelBounds.hP) * scale;
		var modelCenterZ = originalCenter.Z * scale;
		var modelCenterY = originalCenter.cn * scale;
		var modelCenterX = originalCenter.cm * scale;
		var k = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$zDirection(viewFrame));
		var zDimension = ($elm$core$Basics$abs(modelXDimension * k.cm) + $elm$core$Basics$abs(modelYDimension * k.cn)) + $elm$core$Basics$abs(modelZDimension * k.Z);
		var j = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$yDirection(viewFrame));
		var yDimension = ($elm$core$Basics$abs(modelXDimension * j.cm) + $elm$core$Basics$abs(modelYDimension * j.cn)) + $elm$core$Basics$abs(modelZDimension * j.Z);
		var i = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$xDirection(viewFrame));
		var xDimension = ($elm$core$Basics$abs(modelXDimension * i.cm) + $elm$core$Basics$abs(modelYDimension * i.cn)) + $elm$core$Basics$abs(modelZDimension * i.Z);
		var nodeBounds = A2(
			$ianmackenzie$elm_geometry$BoundingBox3d$withDimensions,
			_Utils_Tuple3(xDimension, yDimension, zDimension),
			A2(
				$ianmackenzie$elm_geometry$Point3d$relativeTo,
				viewFrame,
				A3($ianmackenzie$elm_geometry$Point3d$meters, modelCenterX, modelCenterY, modelCenterZ)));
		if (!current.$) {
			var currentBounds = current.a;
			return $elm$core$Maybe$Just(
				A2($ianmackenzie$elm_geometry$BoundingBox3d$union, currentBounds, nodeBounds));
		} else {
			return $elm$core$Maybe$Just(nodeBounds);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$getViewBounds = F4(
	function (viewFrame, scale, current, nodes) {
		getViewBounds:
		while (true) {
			if (nodes.b) {
				var first = nodes.a;
				var rest = nodes.b;
				switch (first.$) {
					case 0:
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = current,
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					case 1:
						var modelBounds = first.a;
						var updated = A4($ianmackenzie$elm_3d_scene$Scene3d$updateViewBounds, viewFrame, scale, modelBounds, current);
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = updated,
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					case 2:
						var modelBounds = first.a;
						var updated = A4($ianmackenzie$elm_3d_scene$Scene3d$updateViewBounds, viewFrame, scale, modelBounds, current);
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = updated,
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					case 3:
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = current,
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					case 4:
						var modelBounds = first.a;
						var updated = A4($ianmackenzie$elm_3d_scene$Scene3d$updateViewBounds, viewFrame, scale, modelBounds, current);
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = updated,
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					case 5:
						var childNodes = first.a;
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = A4($ianmackenzie$elm_3d_scene$Scene3d$getViewBounds, viewFrame, scale, current, childNodes),
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
					default:
						var transformation = first.a;
						var childNode = first.b;
						var localViewFrame = A2(
							$ianmackenzie$elm_geometry$Frame3d$relativeTo,
							$ianmackenzie$elm_3d_scene$Scene3d$Transformation$placementFrame(transformation),
							viewFrame);
						var localScale = scale * transformation.dR;
						var $temp$viewFrame = viewFrame,
							$temp$scale = scale,
							$temp$current = A4(
							$ianmackenzie$elm_3d_scene$Scene3d$getViewBounds,
							localViewFrame,
							localScale,
							current,
							_List_fromArray(
								[childNode])),
							$temp$nodes = rest;
						viewFrame = $temp$viewFrame;
						scale = $temp$scale;
						current = $temp$current;
						nodes = $temp$nodes;
						continue getViewBounds;
				}
			} else {
				return current;
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$identity = {fT: true, y: 1, z: 0, A: 0, B: 0, C: 1, D: 0, E: 0, F: 0, G: 1, N: 0, O: 0, P: 0, dR: 1};
var $ianmackenzie$elm_units$Length$inMeters = function (_v0) {
	var numMeters = _v0;
	return numMeters;
};
var $ianmackenzie$elm_3d_scene$Scene3d$initStencil = $ianmackenzie$elm_3d_scene$Scene3d$updateStencil(
	{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, eB: 0, eY: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, fm: 255, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace});
var $ianmackenzie$elm_3d_scene$Scene3d$drawInsideStencil = function (lightMask) {
	return A2(
		$elm$core$List$cons,
		$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
			{hG: 1, id: 0, i0: true}),
		A2(
			$elm$core$List$cons,
			$elm_explorations$webgl$WebGL$Settings$StencilTest$test(
				{cy: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, eB: $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits, eY: lightMask, cV: $elm_explorations$webgl$WebGL$Settings$StencilTest$equal, fm: 0, c1: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c2: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep}),
			$ianmackenzie$elm_3d_scene$Scene3d$blendSettings));
};
var $ianmackenzie$elm_3d_scene$Scene3d$enabledFlag = F2(
	function (lightMask, lightIndex) {
		return ((1 & (lightMask >> lightIndex)) === 1) ? 0 : 1;
	});
var $ianmackenzie$elm_3d_scene$Scene3d$renderWithinShadows = F3(
	function (meshRenderPasses, lightMatrices, numShadowingLights) {
		return $elm$core$List$concat(
			A2(
				$elm$core$List$map,
				function (lightMask) {
					var stencilMask = lightMask << 4;
					var enabledLights = A4(
						$elm_explorations$linear_algebra$Math$Vector4$vec4,
						A2($ianmackenzie$elm_3d_scene$Scene3d$enabledFlag, lightMask, 0),
						A2($ianmackenzie$elm_3d_scene$Scene3d$enabledFlag, lightMask, 1),
						A2($ianmackenzie$elm_3d_scene$Scene3d$enabledFlag, lightMask, 2),
						A2($ianmackenzie$elm_3d_scene$Scene3d$enabledFlag, lightMask, 3));
					return A3(
						$ianmackenzie$elm_3d_scene$Scene3d$call,
						meshRenderPasses,
						_Utils_Tuple2(lightMatrices, enabledLights),
						$ianmackenzie$elm_3d_scene$Scene3d$drawInsideStencil(stencilMask));
				},
				A2(
					$elm$core$List$range,
					1,
					A2($elm$core$Basics$pow, 2, numShadowingLights) - 1)));
	});
var $elm_explorations$linear_algebra$Math$Matrix4$toRecord = _MJS_m4x4toRecord;
var $ianmackenzie$elm_3d_scene$Scene3d$writeDepth = _List_fromArray(
	[
		$elm_explorations$webgl$WebGL$Settings$DepthTest$default,
		A4($elm_explorations$webgl$WebGL$Settings$colorMask, false, false, false, false)
	]);
var $ianmackenzie$elm_3d_scene$Scene3d$toWebGLEntities = function (_arguments) {
	var cameraFrame = $ianmackenzie$elm_3d_camera$Camera3d$frame(_arguments.cs);
	var _v0 = $ianmackenzie$elm_3d_scene$Scene3d$Entity$group(_arguments.hz);
	var rootNode = _v0;
	var _v1 = A4(
		$ianmackenzie$elm_3d_scene$Scene3d$getViewBounds,
		cameraFrame,
		1,
		$elm$core$Maybe$Nothing,
		_List_fromArray(
			[rootNode]));
	if (_v1.$ === 1) {
		return _List_Nil;
	} else {
		var viewBounds = _v1.a;
		var viewMatrix = $ianmackenzie$elm_3d_camera$WebGL$Matrices$viewMatrix(_arguments.cs);
		var _v2 = function () {
			var _v3 = _arguments.iO;
			switch (_v3.$) {
				case 0:
					return _Utils_Tuple2(0, 0);
				case 1:
					return _Utils_Tuple2(1, 0);
				case 2:
					return _Utils_Tuple2(2, 0);
				case 3:
					var overexposureLimit = _v3.a;
					return _Utils_Tuple2(3, overexposureLimit);
				case 4:
					var overexposureLimit = _v3.a;
					return _Utils_Tuple2(4, overexposureLimit);
				default:
					return _Utils_Tuple2(5, 0);
			}
		}();
		var toneMapType = _v2.a;
		var toneMapParam = _v2.b;
		var _v4 = A2($ianmackenzie$elm_3d_scene$Scene3d$computeClipDepths, _arguments.ho, viewBounds);
		var nearClipDepth = _v4.a;
		var farClipDepth = _v4.b;
		var projectionMatrix = A2(
			$ianmackenzie$elm_3d_camera$WebGL$Matrices$projectionMatrix,
			_arguments.cs,
			{fr: _arguments.fr, hH: farClipDepth, ie: nearClipDepth});
		var projectionType = $elm_explorations$linear_algebra$Math$Matrix4$toRecord(projectionMatrix).gf;
		var eyePointOrDirectionToCamera = (!projectionType) ? $ianmackenzie$elm_geometry$Point3d$toMeters(
			$ianmackenzie$elm_3d_camera$Camera3d$eyePoint(_arguments.cs)) : $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$zDirection(cameraFrame));
		var _v5 = _arguments.hC;
		var exposureLuminance = _v5;
		var _v6 = A2($ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb, exposureLuminance, _arguments.i_);
		var referenceWhite = _v6;
		var sceneProperties = $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
			{
				f0: 0,
				f1: eyePointOrDirectionToCamera.cm,
				f2: $elm_explorations$linear_algebra$Math$Vector4$getX(referenceWhite),
				f3: _arguments.iK,
				f4: 0,
				f5: eyePointOrDirectionToCamera.cn,
				f6: $elm_explorations$linear_algebra$Math$Vector4$getY(referenceWhite),
				f7: $ianmackenzie$elm_units$Length$inMeters(
					$ianmackenzie$elm_3d_scene$Scene3d$sceneDiameter(viewBounds)),
				f8: 0,
				f9: eyePointOrDirectionToCamera.Z,
				ga: $elm_explorations$linear_algebra$Math$Vector4$getZ(referenceWhite),
				gb: toneMapType,
				gc: 0,
				gd: projectionType,
				ge: 0,
				gf: toneMapParam
			});
		var renderPasses = A6(
			$ianmackenzie$elm_3d_scene$Scene3d$collectRenderPasses,
			sceneProperties,
			viewMatrix,
			projectionMatrix,
			$ianmackenzie$elm_3d_scene$Scene3d$Transformation$identity,
			rootNode,
			{M: _List_Nil, eU: _List_Nil, W: _List_Nil, p: _List_Nil});
		var _v7 = _arguments.h4;
		switch (_v7.$) {
			case 0:
				var lightMatrices = _v7.a;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.M,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							$ianmackenzie$elm_3d_scene$Scene3d$drawNormally),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.eU, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
						]));
			case 1:
				var lightMatrices = _v7.a;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.M, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally),
							_List_fromArray(
							[$ianmackenzie$elm_3d_scene$Scene3d$initStencil]),
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.W, lightMatrices.cH, $ianmackenzie$elm_3d_scene$Scene3d$createShadowStencil),
							_List_fromArray(
							[
								$ianmackenzie$elm_3d_scene$Scene3d$storeStencilValue(0)
							]),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.M,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							$ianmackenzie$elm_3d_scene$Scene3d$drawOutsideStencil),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(lightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.eU, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
						]));
			default:
				var shadowCasters = _v7.a;
				var allLightMatrices = _v7.b;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.M,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							$ianmackenzie$elm_3d_scene$Scene3d$drawNormally),
							_List_fromArray(
							[$ianmackenzie$elm_3d_scene$Scene3d$initStencil]),
							A2($ianmackenzie$elm_3d_scene$Scene3d$createShadows, renderPasses.W, shadowCasters),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$renderWithinShadows,
							renderPasses.M,
							allLightMatrices,
							$elm$core$List$length(shadowCasters)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullFrontFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$writeDepth)),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.p,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$cullBackFaceSetting, $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual)),
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.eU, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
						]));
		}
	}
};
var $ianmackenzie$elm_geometry$Direction3d$xyZ = F2(
	function (_v0, _v1) {
		var theta = _v0;
		var phi = _v1;
		var cosPhi = $elm$core$Basics$cos(phi);
		return {
			cm: cosPhi * $elm$core$Basics$cos(theta),
			cn: cosPhi * $elm$core$Basics$sin(theta),
			Z: $elm$core$Basics$sin(phi)
		};
	});
var $author$project$View$PondScene$render = F4(
	function (st, season, shadows, entities) {
		var bounce = $ianmackenzie$elm_3d_scene$Scene3d$Light$overhead(
			{
				ef: $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight,
				eo: $ianmackenzie$elm_units$Illuminance$lux(17000),
				fe: $ianmackenzie$elm_geometry$Direction3d$negativeZ
			});
		var _v0 = function () {
			switch (season) {
				case 0:
					return _Utils_Tuple3(5400, 74000, 26000);
				case 1:
					return _Utils_Tuple3(5600, 86000, 25000);
				case 2:
					return _Utils_Tuple3(4500, 74000, 24000);
				default:
					return _Utils_Tuple3(6100, 58000, 33000);
			}
		}();
		var sunTemperature = _v0.a;
		var sunLux = _v0.b;
		var skyLux = _v0.c;
		var sky = $ianmackenzie$elm_3d_scene$Scene3d$Light$overhead(
			{
				ef: $ianmackenzie$elm_3d_scene$Scene3d$Light$skylight,
				eo: $ianmackenzie$elm_units$Illuminance$lux(skyLux),
				fe: $ianmackenzie$elm_geometry$Direction3d$positiveZ
			});
		var sun = A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Light$directional,
			$ianmackenzie$elm_3d_scene$Scene3d$Light$castsShadows(shadows),
			{
				ef: $ianmackenzie$elm_3d_scene$Scene3d$Light$colorTemperature(
					$ianmackenzie$elm_units$Temperature$kelvins(sunTemperature)),
				hu: A2(
					$ianmackenzie$elm_geometry$Direction3d$xyZ,
					$ianmackenzie$elm_units$Angle$degrees(38),
					$ianmackenzie$elm_units$Angle$degrees(-44)),
				eo: $ianmackenzie$elm_units$Illuminance$lux(sunLux)
			});
		return $ianmackenzie$elm_3d_scene$Scene3d$toWebGLEntities(
			{
				fr: st.aZ / st.bn,
				cs: st.cs,
				ho: $author$project$View$PondScene$clipDepth,
				hz: entities,
				hC: $ianmackenzie$elm_3d_scene$Scene3d$exposureValue(14.75),
				h4: A3($ianmackenzie$elm_3d_scene$Scene3d$threeLights, sun, sky, bounce),
				iK: 1,
				iO: $ianmackenzie$elm_3d_scene$Scene3d$noToneMapping,
				i_: $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight
			});
	});
var $author$project$View$PondScene$seasonClass = function (season) {
	switch (season) {
		case 0:
			return 'spring';
		case 1:
			return 'summer';
		case 2:
			return 'autumn';
		default:
			return 'winter';
	}
};
var $author$project$View$PondScene$seasonal = F2(
	function (p, season) {
		switch (season) {
			case 0:
				return _List_fromArray(
					[p.cR, p.ct, p.e0]);
			case 1:
				return _List_fromArray(
					[p.cR, p.ct, p.dY]);
			case 2:
				return _List_fromArray(
					[p.cR, p.ct, p.dY]);
			default:
				return _List_fromArray(
					[p.fl, p.e7]);
		}
	});
var $elm_explorations$webgl$WebGL$Internal$Stencil = function (a) {
	return {$: 2, a: a};
};
var $elm_explorations$webgl$WebGL$stencil = $elm_explorations$webgl$WebGL$Internal$Stencil;
var $author$project$View$Scene$Water$surfaceFragment = {
	src: '\n        precision highp float;\n        uniform vec3 eye;\n        uniform float skin;\n        uniform float murk;\n        uniform float time;\n        uniform vec3 skyLow;\n        uniform vec3 skyHigh;\n        uniform vec3 trees;\n        varying vec3 spot;\n        varying float below;\n\n        float hash(vec2 p) {\n            p = fract(p * vec2(123.34, 345.45));\n            p += dot(p, p + 34.345);\n            return fract(p.x * p.y);\n        }\n\n        float noise(vec2 p) {\n            vec2 i = floor(p);\n            vec2 f = fract(p);\n            f = f * f * (3.0 - 2.0 * f);\n            return mix(\n                mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),\n                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),\n                f.y);\n        }\n\n        float waves(vec2 p) {\n            return noise(p * 1.6 + vec2(time * 0.22, time * 0.13)) * 0.6\n                + noise(p * 3.7 - vec2(time * 0.31, -time * 0.2)) * 0.3\n                + noise(p * 8.0 + vec2(-time * 0.5, time * 0.6)) * 0.1;\n        }\n\n        void main() {\n            if (below < 0.0) { discard; }\n\n            vec2 p = spot.xy;\n            float e = 0.07;\n            float w = waves(p);\n            vec2 slope = vec2(waves(p + vec2(e, 0.0)) - w, waves(p + vec2(0.0, e)) - w) / e;\n            vec3 n = normalize(vec3(-slope * 0.1, 1.0));\n            vec3 toEye = normalize(eye - spot);\n            vec3 r = reflect(-toEye, n);\n\n            // 水の色：深いほど青緑、濁るほど泥色で底が見えなくなる\n            float deep = 1.0 - exp(-below * 1.3);\n            vec3 clean = mix(vec3(0.30, 0.80, 0.74), vec3(0.02, 0.30, 0.46), deep);\n            vec3 muddy = mix(vec3(0.60, 0.56, 0.28), vec3(0.24, 0.34, 0.20), deep);\n            vec3 body = mix(clean, muddy, murk);\n            float cover = clamp(1.0 - exp(-below * (1.4 + 1.8 * murk)), 0.15, 0.92);\n\n            // 底に揺れる光の網\n            float net = 1.0 - abs(noise(p * 2.6 + slope * 0.15 + time * 0.25) * 2.0 - 1.0);\n            net *= 1.0 - abs(noise(p * 3.1 - time * 0.2 + 7.0) * 2.0 - 1.0);\n            float caustic = pow(net, 4.0) * exp(-below * 1.4) * (1.0 - murk) * 0.55;\n\n            if (skin < 0.5) {\n                gl_FragColor = vec4(min(body * cover + vec3(1.0, 0.97, 0.86) * caustic, vec3(1.0)), cover);\n                return;\n            }\n\n            // 空・雲・奥の林の映り込み\n            float fresnel = 0.1 + 0.9 * pow(1.0 - max(dot(n, toEye), 0.0), 3.0);\n            vec3 sky = mix(skyLow, skyHigh, clamp(r.z * 1.15 - 0.1, 0.0, 1.0));\n            vec2 c = p * 0.17 + r.xy * 1.1 + vec2(time * 0.012, 0.0);\n            float cloud = smoothstep(0.5, 0.78, noise(c) * 0.65 + noise(c * 2.7) * 0.35);\n            sky = mix(sky, vec3(1.0), cloud * 0.8);\n            float shade = smoothstep(4.2, 7.6, p.y + slope.y * 0.5 + (noise(p * 1.1) - 0.5) * 1.6);\n            sky = mix(sky, trees, shade * 0.8);\n            float mirror = clamp(fresnel * 1.0 + cloud * 0.08 + shade * 0.16, 0.0, 0.6);\n\n            // 日の光のきらめき\n            float glint = pow(max(dot(r, normalize(vec3(-0.35, 0.62, 0.72))), 0.0), 220.0);\n            float sparkle = step(0.992, noise(p * 9.0 + slope * 0.6 + time * 0.7)) * (1.0 - shade);\n\n            // 岸の白い波\n            float lap = below + (noise(p * 5.0 + time * 0.35) - 0.5) * 0.07 + sin(time * 1.1 + p.x * 1.7 + p.y) * 0.012;\n            float foam = smoothstep(0.05, 0.015, lap) * 0.5;\n\n            // 泳ぐものにかかる薄い水の色\n            float veil = mix(0.12, 0.3, murk) * smoothstep(0.0, 0.25, below);\n            vec3 color = body * veil;\n            float alpha = veil;\n            color = color * (1.0 - mirror) + sky * mirror;\n            alpha = alpha * (1.0 - mirror) + mirror;\n            color = color * (1.0 - foam) + vec3(foam);\n            alpha = alpha * (1.0 - foam) + foam;\n            color += vec3(1.0, 0.97, 0.86) * (glint * 0.4 + sparkle * 0.35);\n            gl_FragColor = vec4(min(color, vec3(1.0)), clamp(alpha, 0.0, 1.0));\n        }\n    ',
	attributes: {},
	uniforms: {eye: 'hD', murk: 'ib', skin: 'gR', skyHigh: 'gS', skyLow: 'gT', time: 'iM', trees: 'g4'}
};
var $author$project$View$Scene$Water$surfaceVertex = {
	src: '\n        precision highp float;\n        attribute vec3 position;\n        uniform mat4 view;\n        uniform float level;\n        varying vec3 spot;\n        varying float below;\n\n        void main() {\n            spot = vec3(position.xy, level);\n            below = level - position.z;\n            gl_Position = view * vec4(spot, 1.0);\n        }\n    ',
	attributes: {position: 'iv'},
	uniforms: {level: 'aM', view: 'iY'}
};
var $author$project$View$Scene$Water$surface = F3(
	function (mesh, layer, _v0) {
		var view = _v0.iY;
		var eye = _v0.hD;
		var level = _v0.aM;
		var murk = _v0.ib;
		var time = _v0.iM;
		var season = _v0.dS;
		var _v1 = function () {
			switch (season) {
				case 0:
					return _Utils_Tuple3(
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.8, 0.92, 0.98),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.45, 0.72, 0.93),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.36, 0.55, 0.33));
				case 1:
					return _Utils_Tuple3(
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.74, 0.92, 1),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.26, 0.62, 0.92),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.15, 0.4, 0.24));
				case 2:
					return _Utils_Tuple3(
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 0.88, 0.72),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.5, 0.68, 0.85),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.62, 0.38, 0.18));
				default:
					return _Utils_Tuple3(
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.9, 0.94, 0.98),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.62, 0.74, 0.86),
						A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.42, 0.42, 0.4));
			}
		}();
		var skyLow = _v1.a;
		var skyHigh = _v1.b;
		var trees = _v1.c;
		return A5(
			$elm_explorations$webgl$WebGL$entityWith,
			$author$project$View$Scene$Water$settings,
			$author$project$View$Scene$Water$surfaceVertex,
			$author$project$View$Scene$Water$surfaceFragment,
			mesh,
			{
				hD: eye,
				aM: level,
				ib: murk,
				gR: function () {
					if (!layer) {
						return 0;
					} else {
						return 1;
					}
				}(),
				gS: skyHigh,
				gT: skyLow,
				iM: time,
				g4: trees,
				iY: view
			});
	});
var $elm_explorations$webgl$WebGL$toHtmlWith = F3(
	function (options, attributes, entities) {
		return A3(_WebGL_toHtml, options, attributes, entities);
	});
var $author$project$View$Scene$Models$buoy = function (paint) {
	return $elm$core$List$concat(
		_List_fromArray(
			[
				A5(
				$author$project$View$Scene$Shape$stick,
				4,
				21,
				_Utils_Tuple2(0.012, 0.012),
				_Utils_Tuple3(0, 0, 0.42),
				_Utils_Tuple3(0, 0, 0.8)),
				A4(
				$author$project$View$Scene$Shape$move,
				0,
				0,
				0.86,
				A2(
					$author$project$View$Scene$Shape$grow,
					0.1,
					A3($author$project$View$Scene$Shape$ball, 8, 5, paint)))
			]));
};
var $author$project$View$Scene$Models$shaded = F2(
	function (parts, shadowParts) {
		return {
			ft: $author$project$View$Scene$Shape$mesh(
				$elm$core$List$concat(parts)),
			iC: $elm$core$Maybe$Just(
				$author$project$View$Scene$Shape$shadow(
					$elm$core$List$concat(shadowParts)))
		};
	});
var $author$project$View$Scene$Models$cage = function () {
	var ring = function (x) {
		return A4(
			$author$project$View$Scene$Shape$move,
			x,
			0,
			0.24,
			A2(
				$author$project$View$Scene$Shape$tilt,
				$elm$core$Basics$pi / 2,
				A3(
					$author$project$View$Scene$Shape$lathe,
					10,
					10,
					_List_fromArray(
						[
							_Utils_Tuple3(0.24, -0.018, 0.2),
							_Utils_Tuple3(0.265, 0, 0.9),
							_Utils_Tuple3(0.24, 0.018, 0.6)
						]))));
	};
	return A2(
		$author$project$View$Scene$Models$shaded,
		_List_fromArray(
			[
				A4(
				$author$project$View$Scene$Shape$move,
				0,
				0,
				0.24,
				A2(
					$author$project$View$Scene$Shape$tilt,
					$elm$core$Basics$pi / 2,
					A3(
						$author$project$View$Scene$Shape$lathe,
						10,
						32,
						_List_fromArray(
							[
								_Utils_Tuple3(0.07, -0.36, 0.1),
								_Utils_Tuple3(0.22, -0.3, 0.4),
								_Utils_Tuple3(0.235, 0, 0.7),
								_Utils_Tuple3(0.22, 0.3, 0.9),
								_Utils_Tuple3(0.07, 0.36, 1)
							])))),
				ring(-0.29),
				ring(0),
				ring(0.29),
				A4(
				$author$project$View$Scene$Shape$move,
				0.37,
				0,
				0.24,
				A2(
					$author$project$View$Scene$Shape$tilt,
					$elm$core$Basics$pi / 2,
					A2(
						$author$project$View$Scene$Shape$grow,
						0.08,
						A3($author$project$View$Scene$Shape$disc, 8, 20, 0)))),
				A4(
				$author$project$View$Scene$Shape$move,
				-0.37,
				0,
				0.24,
				A2(
					$author$project$View$Scene$Shape$tilt,
					(-$elm$core$Basics$pi) / 2,
					A2(
						$author$project$View$Scene$Shape$grow,
						0.08,
						A3($author$project$View$Scene$Shape$disc, 8, 20, 0)))),
				$author$project$View$Scene$Models$buoy(35)
			]),
		_List_fromArray(
			[
				A2(
				$author$project$View$Scene$Shape$box,
				32,
				_Utils_Tuple3(0.7, 0.44, 0.44))
			]));
}();
var $author$project$View$Scene$Models$continuous = A2(
	$author$project$View$Scene$Models$shaded,
	_List_fromArray(
		[
			A4(
			$author$project$View$Scene$Shape$move,
			-0.22,
			0,
			0,
			A2(
				$author$project$View$Scene$Shape$box,
				33,
				_Utils_Tuple3(0.42, 0.46, 0.42))),
			A4(
			$author$project$View$Scene$Shape$move,
			0.22,
			0,
			0,
			A2(
				$author$project$View$Scene$Shape$box,
				34,
				_Utils_Tuple3(0.42, 0.5, 0.46))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.22,
			0,
			0.42,
			A2(
				$author$project$View$Scene$Shape$box,
				34,
				_Utils_Tuple3(0.3, 0.34, 0.03))),
			A4(
			$author$project$View$Scene$Shape$move,
			0.22,
			0,
			0.46,
			A2(
				$author$project$View$Scene$Shape$box,
				33,
				_Utils_Tuple3(0.3, 0.05, 0.05))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.22,
			0,
			0,
			$author$project$View$Scene$Models$buoy(35))
		]),
	_List_fromArray(
		[
			A2(
			$author$project$View$Scene$Shape$box,
			33,
			_Utils_Tuple3(0.86, 0.48, 0.44))
		]));
var $author$project$View$PondScene$trap = F3(
	function (frame, config, _v0) {
		var c = _v0.a;
		var tr = _v0.b;
		var model = function () {
			var _v2 = $author$project$Domain$Trap$kind(tr);
			if (!_v2) {
				return $author$project$View$Scene$Models$cage;
			} else {
				return $author$project$View$Scene$Models$continuous;
			}
		}();
		var lifted = _Utils_eq(
			config.o,
			$elm$core$Maybe$Just(
				$author$project$View$PondScene$CarryTrap(c)));
		var t = lifted ? $author$project$Domain$Pond$tileAt(
			A2(
				$elm$core$Maybe$withDefault,
				$author$project$Domain$Pond$cellOf(c),
				config.aL)) : $author$project$Domain$Pond$waterTile(c);
		var _v1 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v1.a;
		var y = _v1.b;
		return A3(
			$author$project$View$PondScene$put,
			frame,
			model,
			{
				r: (0.5 * ($author$project$View$Scene$Palette$hash(t.gN * 13) - 0.5)) + (0.05 * $elm$core$Basics$sin((frame.iM * 0.8) + x)),
				X: 1.05,
				cm: x,
				cn: y,
				Z: (A4($author$project$View$PondScene$swimZ, frame, 0.3, x, y) + (0.015 * $elm$core$Basics$sin(((frame.iM * 1.4) + (x * 3)) + y))) + (lifted ? 0.5 : 0)
			});
	});
var $author$project$View$Scene$Models$tub = A2(
	$author$project$View$Scene$Models$shaded,
	_List_fromArray(
		[
			A3(
			$author$project$View$Scene$Shape$lathe,
			14,
			15,
			_List_fromArray(
				[
					_Utils_Tuple3(0.36, -0.05, 0.1),
					_Utils_Tuple3(0.46, 0.34, 0.6),
					_Utils_Tuple3(0.5, 0.36, 0.9),
					_Utils_Tuple3(0.42, 0.34, 0.7)
				])),
			A4(
			$author$project$View$Scene$Shape$move,
			0,
			0,
			0.3,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.43,
				A3($author$project$View$Scene$Shape$disc, 14, 29, 0.25))),
			A2(
			$elm$core$List$concatMap,
			function (k) {
				var r = 0.08 + (0.24 * $author$project$View$Scene$Palette$hash(k * 7));
				var a = k * 2.4;
				return A5(
					$author$project$View$Scene$Shape$stick,
					3,
					5,
					_Utils_Tuple2(0.022, 0.006),
					_Utils_Tuple3(
						r * $elm$core$Basics$cos(a),
						r * $elm$core$Basics$sin(a),
						0.28),
					_Utils_Tuple3(
						(r * $elm$core$Basics$cos(a)) * 1.5,
						(r * $elm$core$Basics$sin(a)) * 1.5,
						0.6 + (0.35 * $author$project$View$Scene$Palette$hash(k * 11))));
			},
			A2($elm$core$List$range, 0, 8)),
			A4(
			$author$project$View$Scene$Shape$move,
			0.18,
			-0.16,
			0.32,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.13,
				A3($author$project$View$Scene$Shape$disc, 7, 37, 0.6))),
			A4(
			$author$project$View$Scene$Shape$move,
			-0.2,
			-0.12,
			0.32,
			A2(
				$author$project$View$Scene$Shape$grow,
				0.1,
				A3($author$project$View$Scene$Shape$disc, 7, 37, 0.8)))
		]),
	_List_fromArray(
		[
			A3(
			$author$project$View$Scene$Shape$lathe,
			10,
			20,
			_List_fromArray(
				[
					_Utils_Tuple3(0, 0, 0),
					_Utils_Tuple3(0.46, 0, 0),
					_Utils_Tuple3(0.5, 0.36, 0),
					_Utils_Tuple3(0, 0.36, 0)
				]))
		]));
var $author$project$View$Scene$Models$tubSpots = function (site) {
	if (!site) {
		return _List_fromArray(
			[
				_Utils_Tuple2(4.3, -6.95),
				_Utils_Tuple2(5.5, -7.05),
				_Utils_Tuple2(8.7, -6.95)
			]);
	} else {
		return _List_fromArray(
			[
				_Utils_Tuple2(4.3, -6.95),
				_Utils_Tuple2(5.5, -7.05),
				_Utils_Tuple2(6.7, -6.95)
			]);
	}
};
var $author$project$View$PondScene$tubs = F2(
	function (frame, world) {
		return A2($author$project$Domain$World$knows, 17, world) ? A2(
			$elm$core$List$map,
			function (_v0) {
				var x = _v0.a;
				var y = _v0.b;
				return A3(
					$author$project$View$PondScene$put,
					frame,
					$author$project$View$Scene$Models$tub,
					{
						r: 0,
						X: 1,
						cm: x,
						cn: y,
						Z: A3($author$project$View$Scene$Ground$height, world.k, x, y)
					});
			},
			A2(
				$elm$core$List$take,
				$author$project$Domain$Restoring$tubs,
				$author$project$View$Scene$Models$tubSpots(world.k))) : _List_Nil;
	});
var $author$project$Domain$Water$turbidity = function (_v0) {
	var c = _v0;
	return c.bc;
};
var $author$project$Domain$World$turbidity = function (w) {
	return $author$project$Domain$Water$turbidity(w.aG);
};
var $author$project$View$PondScene$unitFor = F2(
	function (maxDots, count) {
		return A2(
			$elm$core$Basics$max,
			1,
			$elm$core$Basics$ceiling(count / maxDots));
	});
var $author$project$View$PondScene$units = function (world) {
	var totals = $author$project$Domain$World$crayfishTotals(world);
	return {
		fp: A2($author$project$View$PondScene$unitFor, 150, totals.an),
		fw: A2(
			$author$project$View$PondScene$unitFor,
			60,
			totals.hj + $author$project$Domain$Crayfish$brooding(
				$author$project$Domain$World$crayfishCensus(world))),
		cC: A2($author$project$View$PondScene$unitFor, 120, totals.en)
	};
};
var $author$project$View$Scene$Models$person = function (shirt) {
	return A2(
		$author$project$View$Scene$Models$shaded,
		_List_fromArray(
			[
				$author$project$View$Scene$Models$both(
				function (s) {
					return A4(
						$author$project$View$Scene$Shape$move,
						0,
						0.085 * s,
						0,
						A3(
							$author$project$View$Scene$Shape$lathe,
							7,
							19,
							_List_fromArray(
								[
									_Utils_Tuple3(0, 0, 0),
									_Utils_Tuple3(0.1, 0.01, 0.1),
									_Utils_Tuple3(0.085, 0.3, 0.7)
								])));
				}),
				A3(
				$author$project$View$Scene$Shape$lathe,
				10,
				19,
				_List_fromArray(
					[
						_Utils_Tuple3(0.13, 0.22, 0.3),
						_Utils_Tuple3(0.19, 0.3, 0.6),
						_Utils_Tuple3(0.185, 0.46, 1)
					])),
				A3(
				$author$project$View$Scene$Shape$lathe,
				10,
				shirt,
				_List_fromArray(
					[
						_Utils_Tuple3(0.19, 0.44, 0.2),
						_Utils_Tuple3(0.18, 0.58, 0.7),
						_Utils_Tuple3(0.09, 0.68, 1),
						_Utils_Tuple3(0, 0.69, 1)
					])),
				$author$project$View$Scene$Models$both(
				function (s) {
					return _Utils_ap(
						A5(
							$author$project$View$Scene$Shape$stick,
							6,
							shirt,
							_Utils_Tuple2(0.06, 0.05),
							_Utils_Tuple3(0, 0.15 * s, 0.6),
							_Utils_Tuple3(0.12, 0.25 * s, 0.4)),
						A4(
							$author$project$View$Scene$Shape$move,
							0.13,
							0.26 * s,
							0.37,
							A2(
								$author$project$View$Scene$Shape$grow,
								0.055,
								A3($author$project$View$Scene$Shape$ball, 6, 4, 13))));
				}),
				A4(
				$author$project$View$Scene$Shape$move,
				0,
				0,
				0.86,
				A4(
					$author$project$View$Scene$Shape$stretch,
					0.2,
					0.21,
					0.2,
					A3($author$project$View$Scene$Shape$ball, 10, 7, 13))),
				$author$project$View$Scene$Models$both(
				function (s) {
					return A4(
						$author$project$View$Scene$Shape$move,
						0.185,
						0.075 * s,
						0.87,
						A4(
							$author$project$View$Scene$Shape$stretch,
							0.018,
							0.022,
							0.035,
							A3($author$project$View$Scene$Shape$ball, 5, 4, 20)));
				}),
				$author$project$View$Scene$Models$both(
				function (s) {
					return A4(
						$author$project$View$Scene$Shape$move,
						0.165,
						0.12 * s,
						0.8,
						A4(
							$author$project$View$Scene$Shape$stretch,
							0.015,
							0.03,
							0.02,
							A3($author$project$View$Scene$Shape$ball, 5, 4, 18)));
				}),
				A3(
				$author$project$View$Scene$Shape$lathe,
				14,
				14,
				_List_fromArray(
					[
						_Utils_Tuple3(0.36, 0.95, 0.15),
						_Utils_Tuple3(0.35, 0.98, 0.8),
						_Utils_Tuple3(0.19, 1.0, 0.6),
						_Utils_Tuple3(0.16, 1.12, 0.95),
						_Utils_Tuple3(0, 1.16, 1)
					])),
				A3(
				$author$project$View$Scene$Shape$lathe,
				12,
				23,
				_List_fromArray(
					[
						_Utils_Tuple3(0.195, 0.99, 0.7),
						_Utils_Tuple3(0.187, 1.04, 0.9)
					]))
			]),
		_List_fromArray(
			[
				A3(
				$author$project$View$Scene$Shape$lathe,
				8,
				20,
				_List_fromArray(
					[
						_Utils_Tuple3(0, 0, 0),
						_Utils_Tuple3(0.17, 0, 0),
						_Utils_Tuple3(0.19, 0.6, 0),
						_Utils_Tuple3(0.34, 0.96, 0),
						_Utils_Tuple3(0, 1.14, 0)
					]))
			]));
};
var $author$project$View$PondScene$people = $elm$core$Array$fromList(
	A2(
		$elm$core$List$map,
		$author$project$View$Scene$Models$person,
		_List_fromArray(
			[15, 16, 17, 18])));
var $author$project$View$PondScene$someone = function (k) {
	return A2(
		$elm$core$Maybe$withDefault,
		$author$project$View$Scene$Models$crayfish,
		A2(
			$elm$core$Array$get,
			A2($elm$core$Basics$modBy, 4, k),
			$author$project$View$PondScene$people));
};
var $author$project$View$PondScene$volunteers = F2(
	function (frame, world) {
		var n = world.ao.fg;
		var _v0 = function () {
			var _v1 = world.k;
			if (!_v1) {
				return _Utils_Tuple2(-10.4, 20);
			} else {
				return _Utils_Tuple2(-3.9, 7.8);
			}
		}();
		var west = _v0.a;
		var breadth = _v0.b;
		var gap = A2(
			$elm$core$Basics$min,
			1.5,
			breadth / A2($elm$core$Basics$max, 1, n - 1));
		return A2(
			$elm$core$List$map,
			function (k) {
				var y = (-7.75) + (0.3 * ($author$project$View$Scene$Palette$hash(k * 7) - 0.5));
				var x = (west + (gap * k)) + (0.25 * ($author$project$View$Scene$Palette$hash(k * 5) - 0.5));
				return A3(
					$author$project$View$PondScene$put,
					frame,
					$author$project$View$PondScene$someone(k),
					{
						r: (-($elm$core$Basics$pi / 2)) + (0.9 * $elm$core$Basics$sin((frame.iM * 0.35) + (k * 1.7))),
						X: 1,
						cm: x,
						cn: y,
						Z: A3($author$project$View$Scene$Ground$height, world.k, x, y) + (0.05 * A2(
							$elm$core$Basics$pow,
							A2(
								$elm$core$Basics$max,
								0,
								$elm$core$Basics$sin((frame.iM * 2.6) + (k * 2.1))),
							6))
					});
			},
			A2($elm$core$List$range, 0, n - 1));
	});
var $author$project$View$PondScene$onLoop = F2(
	function (_v0, turn) {
		var heart = _v0.em;
		var loop = _v0.eA;
		var t = (-turn) * $author$project$View$PondScene$loopSteps;
		var radius = function (k) {
			return A2(
				$elm$core$Maybe$withDefault,
				1,
				A2(
					$elm$core$Array$get,
					A2($elm$core$Basics$modBy, $author$project$View$PondScene$loopSteps, k),
					loop));
		};
		var i = $elm$core$Basics$floor(t);
		var r = radius(i) + ((radius(i + 1) - radius(i)) * (t - i));
		var a = ((-2) * $elm$core$Basics$pi) * turn;
		return _Utils_Tuple2(
			heart.cm + (r * $elm$core$Basics$cos(a)),
			heart.cn + (r * $elm$core$Basics$sin(a)));
	});
var $author$project$View$PondScene$walker = F2(
	function (frame, world) {
		if (($author$project$Domain$WaterDict$size(world.iR) > 0) && $author$project$Domain$World$trapsWorking(world)) {
			var turn = frame.iM / 45;
			var _v0 = A2($author$project$View$PondScene$onLoop, frame.ah, turn);
			var x = _v0.a;
			var y = _v0.b;
			var _v1 = A2($author$project$View$PondScene$onLoop, frame.ah, turn + 0.004);
			var nextX = _v1.a;
			var nextY = _v1.b;
			return _List_fromArray(
				[
					A3(
					$author$project$View$PondScene$put,
					frame,
					$author$project$View$PondScene$someone(1),
					{
						r: A2($elm$core$Basics$atan2, nextY - y, nextX - x),
						X: 1.1,
						cm: x,
						cn: y,
						Z: A4($author$project$View$PondScene$swimZ, frame, 0.36, x, y) + (0.04 * $elm$core$Basics$abs(
							$elm$core$Basics$sin(frame.iM * 5)))
					})
				]);
		} else {
			return _List_Nil;
		}
	});
var $elm$html$Html$Attributes$width = function (n) {
	return A2(
		_VirtualDom_attribute,
		'width',
		$elm$core$String$fromInt(n));
};
var $author$project$View$PondScene$view = F3(
	function (scene, config, world) {
		var viewpoint = scene.cd;
		var unit = $author$project$View$PondScene$units(world);
		var time = scene.iM;
		var look = scene.h5;
		var frame = {
			aM: $author$project$View$Scene$Ground$levelAt(
				$author$project$Domain$World$drawdownNow(world)),
			h5: look,
			dD: $author$project$Domain$Calendar$daysElapsed(world.hq) + config.hr,
			ah: scene.ah,
			dS: $author$project$Domain$Calendar$season(world.hq),
			cd: viewpoint,
			iM: time
		};
		var water = function (layer) {
			return A3(
				$author$project$View$Scene$Water$surface,
				scene.ah.fh,
				layer,
				{
					hD: $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
						$ianmackenzie$elm_geometry$Point3d$toMeters(
							$ianmackenzie$elm_3d_camera$Camera3d$eyePoint(viewpoint.cs))),
					aM: frame.aM,
					ib: A3(
						$elm$core$Basics$clamp,
						0,
						1,
						$author$project$Domain$World$turbidity(world)),
					dS: frame.dS,
					iM: time,
					iY: viewpoint.ba
				});
		};
		var entities = $elm$core$List$concat(
			_List_fromArray(
				[
					A2(
					$elm$core$List$cons,
					$author$project$View$PondScene$backdrop,
					A2(
						$elm$core$List$cons,
						A2(
							$ianmackenzie$elm_3d_scene$Scene3d$mesh,
							$ianmackenzie$elm_3d_scene$Scene3d$Material$texturedMatte(look.hO),
							scene.ah.e8),
						A2(
							$elm$core$List$map,
							function (m) {
								return A3(
									$author$project$View$PondScene$put,
									frame,
									m,
									{r: 0, X: 1, cm: 0, cn: 0, Z: 0});
							},
							A2($author$project$View$PondScene$seasonal, scene.ah, frame.dS)))),
					$author$project$Domain$World$trapsWorking(world) ? A2(
					$elm$core$List$map,
					A2($author$project$View$PondScene$trap, frame, config),
					$author$project$Domain$WaterDict$toList(world.iR)) : _List_Nil,
					A3($author$project$View$PondScene$fence, frame, config, world),
					A2($author$project$View$PondScene$tubs, frame, world),
					A2($author$project$View$PondScene$volunteers, frame, world),
					A2($author$project$View$PondScene$walker, frame, world)
				]));
		var drifting = function () {
			var _v0 = frame.dS;
			switch (_v0) {
				case 0:
					return _List_fromArray(
						[
							A3($author$project$View$Scene$Water$drift, 0, viewpoint.ba, time)
						]);
				case 1:
					return _List_Nil;
				case 2:
					return _List_fromArray(
						[
							A3($author$project$View$Scene$Water$drift, 1, viewpoint.ba, time)
						]);
				default:
					return _List_fromArray(
						[
							A3($author$project$View$Scene$Water$drift, 2, viewpoint.ba, time)
						]);
			}
		}();
		var creatures = A2(
			$elm$core$List$cons,
			$author$project$View$PondScene$backdrop,
			_Utils_ap(
				A3($author$project$View$PondScene$crayfish, frame, unit, world),
				_Utils_ap(
					A2($author$project$View$PondScene$plants, frame, world),
					A2($author$project$View$PondScene$natives, frame, world))));
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('pond-3d'),
					$elm$html$Html$Attributes$class(
					$author$project$View$PondScene$seasonClass(frame.dS))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('scene')
						]),
					_List_fromArray(
						[
							A3(
							$elm_explorations$webgl$WebGL$toHtmlWith,
							_List_fromArray(
								[
									$elm_explorations$webgl$WebGL$depth(1),
									$elm_explorations$webgl$WebGL$stencil(0),
									$elm_explorations$webgl$WebGL$alpha(true),
									$elm_explorations$webgl$WebGL$antialias,
									A4($elm_explorations$webgl$WebGL$clearColor, 0.35, 0.5, 0.38, 1)
								]),
							_List_fromArray(
								[
									$elm$html$Html$Attributes$width(viewpoint.dJ.a),
									$elm$html$Html$Attributes$height(viewpoint.dJ.b),
									$elm$html$Html$Attributes$class('scene-canvas')
								]),
							$elm$core$List$concat(
								_List_fromArray(
									[
										A4($author$project$View$PondScene$render, viewpoint, frame.dS, true, entities),
										_List_fromArray(
										[
											water(0)
										]),
										A4($author$project$View$PondScene$render, viewpoint, frame.dS, false, creatures),
										A2(
										$elm$core$List$cons,
										water(1),
										drifting)
									]))),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('lens lens-far')
								]),
							_List_Nil),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('lens lens-near')
								]),
							_List_Nil),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('lens-light')
								]),
							_List_Nil)
						])),
					A3($author$project$View$PondScene$overlay, frame, config, world)
				]));
	});
var $author$project$Main$pond = function (model) {
	var config = {o: model.o, hr: model.bg, aL: model.aL, ii: $author$project$Main$ClickCell, ij: $author$project$Main$HoverCell, il: $author$project$Main$PressCell, im: $author$project$Main$DropOnCell, io: $author$project$Main$CancelDrag, ip: $author$project$Main$TouchEndAt, iq: $author$project$Main$TouchMoveTo, ir: $author$project$Main$TouchStartCell, aw: model.aw};
	var _v0 = _Utils_Tuple2(
		$author$project$Main$currentLook(model),
		model.aN);
	if (!_v0.a.$) {
		var look = _v0.a.a;
		return A3(
			$author$project$View$PondScene$view,
			{h5: look, ah: model.ah, cd: model.cd, iM: model.cR},
			config,
			model.h);
	} else {
		if (_v0.b.$ === 2) {
			var _v1 = _v0.a;
			var _v2 = _v0.b;
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pond-note')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('この池は WebGL で描いています。お使いの環境では WebGL が使えないため、表示できません。別のブラウザか、ブラウザの「ハードウェア アクセラレーション」を有効にしてお試しください。')
					]));
		} else {
			var _v3 = _v0.a;
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pond-note')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('池を準備しています…')
					]));
		}
	}
};
var $author$project$Main$recoveryView = function (w) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('pill pond-recovery'),
				$elm$html$Html$Attributes$title('水草・在来の生きもの・水の澄み具合が戻った度合いです')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$span,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('🌿 '),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('recovery-word')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('池の回復')
							]))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('bar')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('fill'),
								A2(
								$elm$html$Html$Attributes$style,
								'width',
								$author$project$Main$pct(
									$author$project$Domain$World$recovery(w)))
							]),
						_List_Nil)
					])),
				A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('num')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						$author$project$Main$int(
							100 * $author$project$Domain$World$recovery(w)) + '%')
					]))
			]));
};
var $elm$html$Html$h1 = _VirtualDom_node('h1');
var $author$project$Main$StartGame = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Pond$deepest = function (site) {
	return A2(
		$elm$core$Maybe$withDefault,
		0,
		$elm$core$List$maximum(
			A2(
				$elm$core$List$map,
				A2(
					$elm$core$Basics$composeR,
					$author$project$Domain$Pond$waterTile,
					function ($) {
						return $.by;
					}),
				$author$project$Domain$Pond$waterCells(site))));
};
var $author$project$Main$pondChoice = F2(
	function (index, site) {
		var size = $elm$core$String$fromInt(
			10 * $elm$core$Basics$round(
				$author$project$Domain$Pond$squareMeters(site) / 10));
		var goal = function () {
			var _v0 = $author$project$Domain$Progress$aim(site);
			if (!_v0) {
				return '生態系の回復（根絶でも達成）';
			} else {
				return '根絶';
			}
		}();
		var depth = $elm$core$String$fromFloat(
			$elm$core$Basics$round(
				$author$project$Domain$Pond$deepest(site) * 100) / 100);
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('pond-choice'),
					$elm$html$Html$Events$onClick(
					$author$project$Main$StartGame(site))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$strong,
					_List_Nil,
					_List_fromArray(
						[
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('stage-number')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$elm$core$String$fromInt(index + 1))
								])),
							$elm$html$Html$text(
							$author$project$Domain$Pond$siteName(site))
						])),
					A2(
					$elm$html$Html$span,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('広さ 約' + (size + ('m²・深さ 最大' + (depth + 'm'))))
						])),
					A2(
					$elm$html$Html$span,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('🏁 ' + goal)
						])),
					A2(
					$elm$html$Html$span,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(
							'📅 ' + ($elm$core$String$fromInt(
								$author$project$Domain$Progress$years(site)) + '年'))
						]))
				]));
	});
var $author$project$Domain$Pond$sites = _List_fromArray(
	[1, 0]);
var $author$project$Main$titleScreen = A2(
	$elm$html$Html$div,
	_List_fromArray(
		[
			$elm$html$Html$Attributes$class('title-screen')
		]),
	_List_fromArray(
		[
			A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('title-card')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('title-icon')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('🦞🏞️🌿')
						])),
					A2(
					$elm$html$Html$h1,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('ため池よみがえり大作戦')
						])),
					A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('subtitle')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('アメリカザリガニ駆除シミュレーション')
						])),
					A2(
					$elm$html$Html$p,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('里山のため池で、特定外来生物アメリカザリガニが大繁殖しています。水草は食べ尽くされ、メダカやゲンゴロウ、トンボのヤゴが姿を消しつつあります。')
						])),
					A2(
					$elm$html$Html$p,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text('地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえるほど「スキルポイント」がたまります。どんな力を伸ばすかは、あなた次第です。')
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('howto')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('🖱️ 池をクリックしてザリガニを捕まえる')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('🌳 スキルツリーで、技・罠・仲間・水辺の力を伸ばす')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('⏸ 季節のレポートやグラフは「メニュー」で確認（時間が止まります）')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('🏁 目標は池ごとに違います')
								]))
						])),
					A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('subtitle')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('池を選んではじめる')
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ponds')
						]),
					A2($elm$core$List$indexedMap, $author$project$Main$pondChoice, $author$project$Domain$Pond$sites))
				]))
		]));
var $author$project$Main$toastView = function (model) {
	var _v0 = model.Y;
	if (!_v0.$) {
		var t = _v0.a;
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('toast')
				]),
			_List_fromArray(
				[
					$elm$html$Html$text(t.am)
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$view = function (model) {
	var _v0 = model.aS;
	if (!_v0) {
		return $author$project$Main$titleScreen;
	} else {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					'game ' + $author$project$Main$layoutClass(model.dt))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stage')
						]),
					_List_fromArray(
						[
							$author$project$Main$pond(model),
							$author$project$Main$toastView(model)
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('top')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('top-bar')
								]),
							_List_fromArray(
								[
									$author$project$Main$dateView(model.h),
									$author$project$Main$recoveryView(model.h),
									$author$project$Main$caughtCount(model.h),
									$author$project$Main$menuButtons(model.h)
								])),
							$author$project$Main$newsView(model)
						])),
					$author$project$Main$menuView(model),
					$author$project$Main$planView(model),
					$author$project$Main$dialogView(model)
				]));
	}
};
var $author$project$Main$main = $elm$browser$Browser$element(
	{hX: $author$project$Main$init, iI: $author$project$Main$subscriptions, iT: $author$project$Main$update, iY: $author$project$Main$view});
_Platform_export({'Main':{'init':$author$project$Main$main(
	A2(
		$elm$json$Json$Decode$andThen,
		function (width) {
			return A2(
				$elm$json$Json$Decode$andThen,
				function (webgl) {
					return A2(
						$elm$json$Json$Decode$andThen,
						function (seed) {
							return A2(
								$elm$json$Json$Decode$andThen,
								function (pixelRatio) {
									return A2(
										$elm$json$Json$Decode$andThen,
										function (height) {
											return A2(
												$elm$json$Json$Decode$andThen,
												function (calm) {
													return $elm$json$Json$Decode$succeed(
														{ec: calm, bn: height, dI: pixelRatio, gN: seed, d3: webgl, aZ: width});
												},
												A2($elm$json$Json$Decode$field, 'calm', $elm$json$Json$Decode$bool));
										},
										A2($elm$json$Json$Decode$field, 'height', $elm$json$Json$Decode$float));
								},
								A2($elm$json$Json$Decode$field, 'pixelRatio', $elm$json$Json$Decode$float));
						},
						A2($elm$json$Json$Decode$field, 'seed', $elm$json$Json$Decode$int));
				},
				A2($elm$json$Json$Decode$field, 'webgl', $elm$json$Json$Decode$bool));
		},
		A2($elm$json$Json$Decode$field, 'width', $elm$json$Json$Decode$float)))(0)}});}(this));