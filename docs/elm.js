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
	if (region.gF.cP === region.aQ.cP)
	{
		return 'on line ' + region.gF.cP;
	}
	return 'on lines ' + region.gF.cP + ' through ' + region.aQ.cP;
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
		impl.hC,
		impl.ix,
		impl.il,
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
		a6: func(record.a6),
		eU: record.eU,
		eL: record.eL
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
		var message = !tag ? value : tag < 3 ? value.a : value.a6;
		var stopPropagation = tag == 1 ? value.b : tag == 3 && value.eU;
		var currentEventNode = (
			stopPropagation && event.stopPropagation(),
			(tag == 2 ? value.b : tag == 3 && value.eL) && event.preventDefault(),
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
		impl.hC,
		impl.ix,
		impl.il,
		function(sendToApp, initialModel) {
			var view = impl.iB;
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
		impl.hC,
		impl.ix,
		impl.il,
		function(sendToApp, initialModel) {
			var divertHrefToApp = impl.eS && impl.eS(sendToApp)
			var view = impl.iB;
			var title = _VirtualDom_doc.title;
			var bodyNode = _VirtualDom_doc.body;
			var currNode = _VirtualDom_virtualize(bodyNode);
			return _Browser_makeAnimator(initialModel, function(model)
			{
				_VirtualDom_divertHrefToApp = divertHrefToApp;
				var doc = view(model);
				var nextNode = _VirtualDom_node('body')(_List_Nil)(doc.fe);
				var patches = _VirtualDom_diff(currNode, nextNode);
				bodyNode = _VirtualDom_applyPatches(bodyNode, currNode, patches, sendToApp);
				currNode = nextNode;
				_VirtualDom_divertHrefToApp = 0;
				(title !== doc.iq) && (_VirtualDom_doc.title = title = doc.iq);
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
	var onUrlChange = impl.h6;
	var onUrlRequest = impl.h7;
	var key = function() { key.a(onUrlChange(_Browser_getUrl())); };

	return _Browser_document({
		eS: function(sendToApp)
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
							&& curr.gp === next.gp
							&& curr.fz === next.fz
							&& curr.gm.a === next.gm.a
						)
							? $elm$browser$Browser$Internal(next)
							: $elm$browser$Browser$External(href)
					));
				}
			});
		},
		hC: function(flags)
		{
			return A3(impl.hC, flags, _Browser_getUrl(), key);
		},
		iB: impl.iB,
		ix: impl.ix,
		il: impl.il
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
		? { fy: 'hidden', g3: 'visibilitychange' }
		:
	(typeof _VirtualDom_doc.mozHidden !== 'undefined')
		? { fy: 'mozHidden', g3: 'mozvisibilitychange' }
		:
	(typeof _VirtualDom_doc.msHidden !== 'undefined')
		? { fy: 'msHidden', g3: 'msvisibilitychange' }
		:
	(typeof _VirtualDom_doc.webkitHidden !== 'undefined')
		? { fy: 'webkitHidden', g3: 'webkitvisibilitychange' }
		: { fy: 'hidden', g3: 'visibilitychange' };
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
		gv: _Browser_getScene(),
		gP: {
			cq: _Browser_window.pageXOffset,
			cr: _Browser_window.pageYOffset,
			a0: _Browser_doc.documentElement.clientWidth,
			ap: _Browser_doc.documentElement.clientHeight
		}
	};
}

function _Browser_getScene()
{
	var body = _Browser_doc.body;
	var elem = _Browser_doc.documentElement;
	return {
		a0: Math.max(body.scrollWidth, body.offsetWidth, elem.scrollWidth, elem.offsetWidth, elem.clientWidth),
		ap: Math.max(body.scrollHeight, body.offsetHeight, elem.scrollHeight, elem.offsetHeight, elem.clientHeight)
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
			gv: {
				a0: node.scrollWidth,
				ap: node.scrollHeight
			},
			gP: {
				cq: node.scrollLeft,
				cr: node.scrollTop,
				a0: node.clientWidth,
				ap: node.clientHeight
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
			gv: _Browser_getScene(),
			gP: {
				cq: x,
				cr: y,
				a0: _Browser_doc.documentElement.clientWidth,
				ap: _Browser_doc.documentElement.clientHeight
			},
			eg: {
				cq: x + rect.left,
				cr: y + rect.top,
				a0: rect.width,
				ap: rect.height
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
    return { cq: a[0], cr: a[1] };
};

var _MJS_v2fromRecord = function(r) {
    return new Float64Array([r.cq, r.cr]);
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
    return { cq: a[0], cr: a[1], _: a[2] };
};

var _MJS_v3fromRecord = function(r) {
    return new Float64Array([r.cq, r.cr, r._]);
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
    return { cq: a[0], cr: a[1], _: a[2], gQ: a[3] };
};

var _MJS_v4fromRecord = function(r) {
    return new Float64Array([r.cq, r.cr, r._, r.gQ]);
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
    m[0] = r.fM;
    m[1] = r.fQ;
    m[2] = r.fU;
    m[3] = r.fY;
    m[4] = r.fN;
    m[5] = r.fR;
    m[6] = r.fV;
    m[7] = r.fZ;
    m[8] = r.fO;
    m[9] = r.fS;
    m[10] = r.fW;
    m[11] = r.f_;
    m[12] = r.fP;
    m[13] = r.fT;
    m[14] = r.fX;
    m[15] = r.f$;
    return m;
};

var _MJS_m4x4toRecord = function(m) {
    return {
        fM: m[0], fQ: m[1], fU: m[2], fY: m[3],
        fN: m[4], fR: m[5], fV: m[6], fZ: m[7],
        fO: m[8], fS: m[9], fW: m[10], f_: m[11],
        fP: m[12], fT: m[13], fX: m[14], f$: m[15]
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
          g6: createTexture,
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
  var elemSize = mesh.a.fq;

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
  if (mesh.a.fC > 0) {
    var indexBuffer = gl.createBuffer();
    var indices = _WebGL_makeIndexedBuffer(mesh.c, mesh.a.fC);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    return {
      numIndices: indices.length,
      indexBuffer: indexBuffer,
      buffers: {}
    };
  } else {
    return {
      numIndices: mesh.a.fq * _WebGL_listLength(mesh.b),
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
      gl.drawElements(entity.d.a.f9, buffer.numIndices, gl.UNSIGNED_INT, 0);
    } else {
      gl.drawArrays(entity.d.a.f9, 0, buffer.numIndices);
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
            tex = texture.g6(gl);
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
		if (!builder.t) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.x),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.x);
		} else {
			var treeLen = builder.t * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.I) : builder.I;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.t);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.x) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.x);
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
					{I: nodeList, t: (len / $elm$core$Array$branchFactor) | 0, x: tail});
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
		return {fu: fragment, fz: host, ca: path, gm: port_, gp: protocol, gq: query};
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
var $elm$core$Basics$clamp = F3(
	function (low, high, number) {
		return (_Utils_cmp(number, low) < 0) ? low : ((_Utils_cmp(number, high) > 0) ? high : number);
	});
var $elm$core$Basics$cos = _Basics_cos;
var $elm$core$Basics$pi = _Basics_pi;
var $elm$core$Basics$degrees = function (angleInDegrees) {
	return (angleInDegrees * $elm$core$Basics$pi) / 180;
};
var $ianmackenzie$elm_geometry$Geometry$Types$Vector3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Vector3d$cross = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return {cq: (v1.cr * v2._) - (v1._ * v2.cr), cr: (v1._ * v2.cq) - (v1.cq * v2._), _: (v1.cq * v2.cr) - (v1.cr * v2.cq)};
	});
var $ianmackenzie$elm_geometry$Geometry$Types$Direction3d = $elm$core$Basics$identity;
var $elm$core$Basics$negate = function (n) {
	return -n;
};
var $elm$core$Basics$abs = function (n) {
	return (n < 0) ? (-n) : n;
};
var $elm$core$Basics$sqrt = _Basics_sqrt;
var $ianmackenzie$elm_geometry$Vector3d$direction = function (_v0) {
	var v = _v0;
	var largestComponent = A2(
		$elm$core$Basics$max,
		$elm$core$Basics$abs(v.cq),
		A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cr),
			$elm$core$Basics$abs(v._)));
	if (!largestComponent) {
		return $elm$core$Maybe$Nothing;
	} else {
		var scaledZ = v._ / largestComponent;
		var scaledY = v.cr / largestComponent;
		var scaledX = v.cq / largestComponent;
		var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
		return $elm$core$Maybe$Just(
			{cq: scaledX / scaledLength, cr: scaledY / scaledLength, _: scaledZ / scaledLength});
	}
};
var $ianmackenzie$elm_units$Quantity$Quantity = $elm$core$Basics$identity;
var $ianmackenzie$elm_units$Quantity$zero = 0;
var $ianmackenzie$elm_geometry$Point3d$distanceFrom = F2(
	function (_v0, _v1) {
		var p1 = _v0;
		var p2 = _v1;
		var deltaZ = p2._ - p1._;
		var deltaY = p2.cr - p1.cr;
		var deltaX = p2.cq - p1.cq;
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
var $ianmackenzie$elm_geometry$Vector3d$from = F2(
	function (_v0, _v1) {
		var p1 = _v0;
		var p2 = _v1;
		return {cq: p2.cq - p1.cq, cr: p2.cr - p1.cr, _: p2._ - p1._};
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
var $ianmackenzie$elm_geometry$Vector3d$dot = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return ((v1.cq * v2.cq) + (v1.cr * v2.cr)) + (v1._ * v2._);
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
var $ianmackenzie$elm_geometry$Vector3d$minus = F2(
	function (_v0, _v1) {
		var v2 = _v0;
		var v1 = _v1;
		return {cq: v1.cq - v2.cq, cr: v1.cr - v2.cr, _: v1._ - v2._};
	});
var $ianmackenzie$elm_geometry$Vector3d$projectionIn = F2(
	function (_v0, _v1) {
		var d = _v0;
		var v = _v1;
		var projectedLength = ((v.cq * d.cq) + (v.cr * d.cr)) + (v._ * d._);
		return {cq: d.cq * projectedLength, cr: d.cr * projectedLength, _: d._ * projectedLength};
	});
var $ianmackenzie$elm_geometry$Vector3d$reverse = function (_v0) {
	var v = _v0;
	return {cq: -v.cq, cr: -v.cr, _: -v._};
};
var $ianmackenzie$elm_geometry$Vector3d$zero = {cq: 0, cr: 0, _: 0};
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
	var absZ = $elm$core$Basics$abs(d._);
	var absY = $elm$core$Basics$abs(d.cr);
	var absX = $elm$core$Basics$abs(d.cq);
	if (_Utils_cmp(absX, absY) < 1) {
		if (_Utils_cmp(absX, absZ) < 1) {
			var scale = $elm$core$Basics$sqrt((d._ * d._) + (d.cr * d.cr));
			return {cq: 0, cr: (-d._) / scale, _: d.cr / scale};
		} else {
			var scale = $elm$core$Basics$sqrt((d.cr * d.cr) + (d.cq * d.cq));
			return {cq: (-d.cr) / scale, cr: d.cq / scale, _: 0};
		}
	} else {
		if (_Utils_cmp(absY, absZ) < 1) {
			var scale = $elm$core$Basics$sqrt((d._ * d._) + (d.cq * d.cq));
			return {cq: d._ / scale, cr: 0, _: (-d.cq) / scale};
		} else {
			var scale = $elm$core$Basics$sqrt((d.cq * d.cq) + (d.cr * d.cr));
			return {cq: (-d.cr) / scale, cr: d.cq / scale, _: 0};
		}
	}
};
var $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis = function (direction) {
	var xDirection = $ianmackenzie$elm_geometry$Direction3d$perpendicularTo(direction);
	var _v0 = xDirection;
	var dX = _v0;
	var _v1 = direction;
	var d = _v1;
	var yDirection = {cq: (d.cr * dX._) - (d._ * dX.cr), cr: (d._ * dX.cq) - (d.cq * dX._), _: (d.cq * dX.cr) - (d.cr * dX.cq)};
	return _Utils_Tuple2(xDirection, yDirection);
};
var $ianmackenzie$elm_geometry$Direction3d$toVector = function (_v0) {
	var directionComponents = _v0;
	return directionComponents;
};
var $ianmackenzie$elm_geometry$Geometry$Types$SketchPlane3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$SketchPlane3d$unsafe = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_camera$Camera3d$Camera3d = $elm$core$Basics$identity;
var $elm$core$Basics$atan2 = _Basics_atan2;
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
		return {cq: (d1.cr * d2._) - (d1._ * d2.cr), cr: (d1._ * d2.cq) - (d1.cq * d2._), _: (d1.cq * d2.cr) - (d1.cr * d2.cq)};
	});
var $ianmackenzie$elm_geometry$SketchPlane3d$xDirection = function (_v0) {
	var properties = _v0;
	return properties.gU;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$yDirection = function (_v0) {
	var properties = _v0;
	return properties.gV;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$normalDirection = function (sketchPlane) {
	return A2(
		$ianmackenzie$elm_geometry$Unsafe$Direction3d$unsafeCrossProduct,
		$ianmackenzie$elm_geometry$SketchPlane3d$xDirection(sketchPlane),
		$ianmackenzie$elm_geometry$SketchPlane3d$yDirection(sketchPlane));
};
var $ianmackenzie$elm_geometry$SketchPlane3d$originPoint = function (_v0) {
	var properties = _v0;
	return properties.gf;
};
var $ianmackenzie$elm_geometry$SketchPlane3d$toFrame = function (sketchPlane) {
	return {
		gf: $ianmackenzie$elm_geometry$SketchPlane3d$originPoint(sketchPlane),
		gU: $ianmackenzie$elm_geometry$SketchPlane3d$xDirection(sketchPlane),
		gV: $ianmackenzie$elm_geometry$SketchPlane3d$yDirection(sketchPlane),
		iO: $ianmackenzie$elm_geometry$SketchPlane3d$normalDirection(sketchPlane)
	};
};
var $ianmackenzie$elm_units$Quantity$twice = function (_v0) {
	var value = _v0;
	return 2 * value;
};
var $ianmackenzie$elm_3d_camera$Camera3d$with = function (given) {
	return {
		bU: given.bU,
		ft: function () {
			var _v0 = given.hr;
			if (!_v0.$) {
				var givenAngle = _v0.a;
				return givenAngle;
			} else {
				var givenHeight = _v0.a;
				return $ianmackenzie$elm_units$Quantity$twice(
					A2(
						$ianmackenzie$elm_units$Angle$atan2,
						$ianmackenzie$elm_units$Quantity$half(givenHeight),
						given.bU));
			}
		}(),
		fv: $ianmackenzie$elm_geometry$SketchPlane3d$toFrame(given.e1),
		ba: given.ba
	};
};
var $ianmackenzie$elm_geometry$SketchPlane3d$through = F2(
	function (givenOrigin, givenNormalDirection) {
		var _v0 = $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis(givenNormalDirection);
		var computedXDirection = _v0.a;
		var computedYDirection = _v0.b;
		return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
			{gf: givenOrigin, gU: computedXDirection, gV: computedYDirection});
	});
var $ianmackenzie$elm_geometry$SketchPlane3d$withNormalDirection = F2(
	function (givenNormalDirection, givenOrigin) {
		return A2($ianmackenzie$elm_geometry$SketchPlane3d$through, givenOrigin, givenNormalDirection);
	});
var $ianmackenzie$elm_3d_camera$Camera3d$lookAt = function (given) {
	var zVector = A2($ianmackenzie$elm_geometry$Vector3d$from, given.hp, given.hk);
	var yVector = $ianmackenzie$elm_geometry$Direction3d$toVector(given.e$);
	var xVector = A2($ianmackenzie$elm_geometry$Vector3d$cross, zVector, yVector);
	var computedViewPlane = function () {
		var _v0 = A3($ianmackenzie$elm_geometry$Direction3d$orthonormalize, zVector, yVector, xVector);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var normalizedZDirection = _v1.a;
			var normalizedYDirection = _v1.b;
			var normalizedXDirection = _v1.c;
			return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
				{gf: given.hk, gU: normalizedXDirection, gV: normalizedYDirection});
		} else {
			var _v2 = $ianmackenzie$elm_geometry$Vector3d$direction(zVector);
			if (!_v2.$) {
				var zDirection = _v2.a;
				return A2($ianmackenzie$elm_geometry$SketchPlane3d$withNormalDirection, zDirection, given.hk);
			} else {
				var _v3 = $ianmackenzie$elm_geometry$Direction3d$perpendicularBasis(given.e$);
				var arbitraryZDirection = _v3.a;
				var arbitraryXDirection = _v3.b;
				return $ianmackenzie$elm_geometry$SketchPlane3d$unsafe(
					{gf: given.hk, gU: arbitraryXDirection, gV: given.e$});
			}
		}
	}();
	return $ianmackenzie$elm_3d_camera$Camera3d$with(
		{
			bU: A2($ianmackenzie$elm_geometry$Point3d$distanceFrom, given.hk, given.hp),
			hr: given.hr,
			ba: given.ba,
			e1: computedViewPlane
		});
};
var $ianmackenzie$elm_geometry$Geometry$Types$Point3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$Point3d$meters = F3(
	function (x, y, z) {
		return {cq: x, cr: y, _: z};
	});
var $elm$core$Basics$min = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) < 0) ? x : y;
	});
var $ianmackenzie$elm_geometry$Direction3d$unsafe = function (givenComponents) {
	return givenComponents;
};
var $ianmackenzie$elm_geometry$Direction3d$positiveZ = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cq: 0, cr: 0, _: 1});
var $elm_explorations$linear_algebra$Math$Vector3$getX = _MJS_v3getX;
var $elm_explorations$linear_algebra$Math$Vector3$getY = _MJS_v3getY;
var $elm_explorations$linear_algebra$Math$Matrix4$transform = _MJS_v3mul4x4;
var $elm_explorations$linear_algebra$Math$Vector3$vec3 = _MJS_v3;
var $author$project$View$PondScene$project = F4(
	function (st, x, y, z) {
		var p = A2(
			$elm_explorations$linear_algebra$Math$Matrix4$transform,
			st.ba,
			A3($elm_explorations$linear_algebra$Math$Vector3$vec3, x, y, z));
		return _Utils_Tuple2(
			(($elm_explorations$linear_algebra$Math$Vector3$getX(p) + 1) / 2) * st.a0,
			((1 - $elm_explorations$linear_algebra$Math$Vector3$getY(p)) / 2) * st.ap);
	});
var $ianmackenzie$elm_units$Angle$radians = function (numRadians) {
	return numRadians;
};
var $elm$core$Basics$round = _Basics_round;
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
var $elm$core$Basics$sin = _Basics_sin;
var $elm$core$Basics$tan = _Basics_tan;
var $ianmackenzie$elm_units$Length$meters = function (numMeters) {
	return numMeters;
};
var $author$project$View$PondScene$clipDepth = $ianmackenzie$elm_units$Length$meters(5);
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
var $elm$core$List$concatMap = F2(
	function (f, list) {
		return $elm$core$List$concat(
			A2($elm$core$List$map, f, list));
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$maxX = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f1;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$maxY = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f2;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$maxZ = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f3;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minX = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f4;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minY = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f5;
};
var $ianmackenzie$elm_geometry$BoundingBox3d$minZ = function (_v0) {
	var boundingBox = _v0;
	return boundingBox.f6;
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
	return {f1: b.f1, f2: b.f2, f3: b.f3, f4: b.f4, f5: b.f5, f6: b.f6};
};
var $ianmackenzie$elm_geometry$Frame3d$copy = function (_v0) {
	var properties = _v0;
	return properties;
};
var $ianmackenzie$elm_3d_camera$Camera3d$frame = function (_v0) {
	var camera = _v0;
	return $ianmackenzie$elm_geometry$Frame3d$copy(camera.fv);
};
var $ianmackenzie$elm_geometry$Geometry$Types$BoundingBox3d = $elm$core$Basics$identity;
var $ianmackenzie$elm_geometry$BoundingBox3d$hullHelp = F7(
	function (currentMinX, currentMaxX, currentMinY, currentMaxY, currentMinZ, currentMaxZ, points) {
		hullHelp:
		while (true) {
			if (points.b) {
				var next = points.a;
				var rest = points.b;
				var _v1 = next;
				var x = _v1.cq;
				var y = _v1.cr;
				var z = _v1._;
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
				return {f1: currentMaxX, f2: currentMaxY, f3: currentMaxZ, f4: currentMinX, f5: currentMinY, f6: currentMinZ};
			}
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$hull = F2(
	function (first, rest) {
		var _v0 = first;
		var x = _v0.cq;
		var y = _v0.cr;
		var z = _v0._;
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
		$elm$core$Basics$abs(v.cq),
		A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cr),
			$elm$core$Basics$abs(v._)));
	if (!largestComponent) {
		return $ianmackenzie$elm_units$Quantity$zero;
	} else {
		var scaledZ = v._ / largestComponent;
		var scaledY = v.cr / largestComponent;
		var scaledX = v.cq / largestComponent;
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
var $ianmackenzie$elm_geometry$Point3d$origin = {cq: 0, cr: 0, _: 0};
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
	return camera.bU;
};
var $ianmackenzie$elm_3d_camera$Camera3d$fovAngle = function (_v0) {
	var camera = _v0;
	return camera.ft;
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
		var nearClipDepth = _v0.hU;
		var farClipDepth = _v0.hn;
		var aspectRatio = _v0.fc;
		var frustumSlope = $ianmackenzie$elm_3d_camera$Camera3d$frustumSlope(camera);
		var _v1 = $ianmackenzie$elm_units$Quantity$abs(nearClipDepth);
		var n = _v1;
		var _v2 = $ianmackenzie$elm_units$Quantity$abs(farClipDepth);
		var f = _v2;
		var _v3 = $ianmackenzie$elm_3d_camera$Camera3d$projection(camera);
		if (!_v3) {
			return $elm$core$Basics$isInfinite(f) ? $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{fM: 1 / (aspectRatio * frustumSlope), fN: 0, fO: 0, fP: 0, fQ: 0, fR: 1 / frustumSlope, fS: 0, fT: 0, fU: 0, fV: 0, fW: -1, fX: (-2) * n, fY: 0, fZ: 0, f_: -1, f$: 0}) : $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{fM: 1 / (aspectRatio * frustumSlope), fN: 0, fO: 0, fP: 0, fQ: 0, fR: 1 / frustumSlope, fS: 0, fT: 0, fU: 0, fV: 0, fW: (-(f + n)) / (f - n), fX: (((-2) * f) * n) / (f - n), fY: 0, fZ: 0, f_: -1, f$: 0});
		} else {
			var _v4 = $ianmackenzie$elm_3d_camera$Camera3d$fovHeight(camera);
			var h = _v4;
			return $elm$core$Basics$isInfinite(f) ? $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{fM: 2 / (aspectRatio * h), fN: 0, fO: 0, fP: 0, fQ: 0, fR: 2 / h, fS: 0, fT: 0, fU: 0, fV: 0, fW: 0, fX: -1, fY: 0, fZ: 0, f_: 0, f$: 1}) : $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
				{fM: 2 / (aspectRatio * h), fN: 0, fO: 0, fP: 0, fQ: 0, fR: 2 / h, fS: 0, fT: 0, fU: 0, fV: 0, fW: (-2) / (f - n), fX: (-(f + n)) / (f - n), fY: 0, fZ: 0, f_: 0, f$: 1});
		}
	});
var $ianmackenzie$elm_geometry$Point3d$relativeTo = F2(
	function (_v0, _v1) {
		var frame = _v0;
		var p = _v1;
		var _v2 = frame.gf;
		var p0 = _v2;
		var deltaX = p.cq - p0.cq;
		var deltaY = p.cr - p0.cr;
		var deltaZ = p._ - p0._;
		var _v3 = frame.iO;
		var k = _v3;
		var _v4 = frame.gV;
		var j = _v4;
		var _v5 = frame.gU;
		var i = _v5;
		return {cq: ((deltaX * i.cq) + (deltaY * i.cr)) + (deltaZ * i._), cr: ((deltaX * j.cq) + (deltaY * j.cr)) + (deltaZ * j._), _: ((deltaX * k.cq) + (deltaY * k.cr)) + (deltaZ * k._)};
	});
var $author$project$View$Scene$Ground$extent = {he: 34, hW: 32, ih: -19, iC: -34};
var $ianmackenzie$elm_geometry$BoundingBox3d$from = F2(
	function (firstPoint, secondPoint) {
		var _v0 = secondPoint;
		var p2 = _v0;
		var x2 = p2.cq;
		var y2 = p2.cr;
		var z2 = p2._;
		var _v1 = firstPoint;
		var p1 = _v1;
		var x1 = p1.cq;
		var y1 = p1.cr;
		var z1 = p1._;
		return {
			f1: A2($elm$core$Basics$max, x1, x2),
			f2: A2($elm$core$Basics$max, y1, y2),
			f3: A2($elm$core$Basics$max, z1, z2),
			f4: A2($elm$core$Basics$min, x1, x2),
			f5: A2($elm$core$Basics$min, y1, y2),
			f6: A2($elm$core$Basics$min, z1, z2)
		};
	});
var $author$project$View$PondScene$sceneBounds = A2(
	$ianmackenzie$elm_geometry$BoundingBox3d$from,
	A3($ianmackenzie$elm_geometry$Point3d$meters, $author$project$View$Scene$Ground$extent.iC - 1, $author$project$View$Scene$Ground$extent.ih - 1, -9),
	A3($ianmackenzie$elm_geometry$Point3d$meters, $author$project$View$Scene$Ground$extent.he + 1, $author$project$View$Scene$Ground$extent.hW + 1, 11));
var $ianmackenzie$elm_geometry$BoundingBox3d$singleton = function (point) {
	var _v0 = point;
	var x = _v0.cq;
	var y = _v0.cr;
	var z = _v0._;
	return {f1: x, f2: y, f3: z, f4: x, f5: y, f6: z};
};
var $ianmackenzie$elm_geometry$Direction3d$positiveX = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cq: 1, cr: 0, _: 0});
var $ianmackenzie$elm_geometry$Direction3d$x = $ianmackenzie$elm_geometry$Direction3d$positiveX;
var $ianmackenzie$elm_geometry$Direction3d$positiveY = $ianmackenzie$elm_geometry$Direction3d$unsafe(
	{cq: 0, cr: 1, _: 0});
var $ianmackenzie$elm_geometry$Direction3d$y = $ianmackenzie$elm_geometry$Direction3d$positiveY;
var $ianmackenzie$elm_geometry$Direction3d$z = $ianmackenzie$elm_geometry$Direction3d$positiveZ;
var $ianmackenzie$elm_geometry$Frame3d$atOrigin = {gf: $ianmackenzie$elm_geometry$Point3d$origin, gU: $ianmackenzie$elm_geometry$Direction3d$x, gV: $ianmackenzie$elm_geometry$Direction3d$y, iO: $ianmackenzie$elm_geometry$Direction3d$z};
var $ianmackenzie$elm_geometry$Frame3d$originPoint = function (_v0) {
	var properties = _v0;
	return properties.gf;
};
var $ianmackenzie$elm_geometry$Direction3d$relativeTo = F2(
	function (_v0, _v1) {
		var frame = _v0;
		var d = _v1;
		var _v2 = frame.iO;
		var k = _v2;
		var _v3 = frame.gV;
		var j = _v3;
		var _v4 = frame.gU;
		var i = _v4;
		return {cq: ((d.cq * i.cq) + (d.cr * i.cr)) + (d._ * i._), cr: ((d.cq * j.cq) + (d.cr * j.cr)) + (d._ * j._), _: ((d.cq * k.cq) + (d.cr * k.cr)) + (d._ * k._)};
	});
var $ianmackenzie$elm_geometry$Frame3d$xDirection = function (_v0) {
	var properties = _v0;
	return properties.gU;
};
var $ianmackenzie$elm_geometry$Frame3d$yDirection = function (_v0) {
	var properties = _v0;
	return properties.gV;
};
var $ianmackenzie$elm_geometry$Frame3d$zDirection = function (_v0) {
	var properties = _v0;
	return properties.iO;
};
var $ianmackenzie$elm_geometry$Frame3d$relativeTo = F2(
	function (otherFrame, frame) {
		return {
			gf: A2(
				$ianmackenzie$elm_geometry$Point3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$originPoint(frame)),
			gU: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$xDirection(frame)),
			gV: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$yDirection(frame)),
			iO: A2(
				$ianmackenzie$elm_geometry$Direction3d$relativeTo,
				otherFrame,
				$ianmackenzie$elm_geometry$Frame3d$zDirection(frame))
		};
	});
var $ianmackenzie$elm_geometry$Direction3d$unwrap = function (_v0) {
	var coordinates = _v0;
	return coordinates;
};
var $ianmackenzie$elm_geometry$Point3d$unwrap = function (_v0) {
	var pointCoordinates = _v0;
	return pointCoordinates;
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
		{fM: i.cq, fN: j.cq, fO: k.cq, fP: p.cq, fQ: i.cr, fR: j.cr, fS: k.cr, fT: p.cr, fU: i._, fV: j._, fW: k._, fX: p._, fY: 0, fZ: 0, f_: 0, f$: 1});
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
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $ianmackenzie$elm_geometry$Point3d$xyz = F3(
	function (_v0, _v1, _v2) {
		var x = _v0;
		var y = _v1;
		var z = _v2;
		return {cq: x, cr: y, _: z};
	});
var $ianmackenzie$elm_geometry$Vector3d$xyz = F3(
	function (_v0, _v1, _v2) {
		var x = _v0;
		var y = _v1;
		var z = _v2;
		return {cq: x, cr: y, _: z};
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
									[b.f6, b.f3]));
						},
						_List_fromArray(
							[b.f5, b.f2]));
				},
				_List_fromArray(
					[b.f4, b.f1])));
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
				{fc: aspect, hn: far, hU: near}),
			$ianmackenzie$elm_3d_camera$WebGL$Matrices$viewMatrix(camera));
	});
var $author$project$View$PondScene$stage = function (area) {
	var roomy = A3(
		$elm$core$Basics$clamp,
		39,
		48,
		$elm$core$Basics$asin(
			A3(
				$elm$core$Basics$clamp,
				0,
				1,
				(((((area.ap - area.is) - area.g_) * 752) / area.a0) / 262) * $elm$core$Basics$sin(
					$elm$core$Basics$degrees(39)))) * (180 / $elm$core$Basics$pi));
	var pitch = A2(
		$elm$core$Basics$max,
		roomy,
		A3($elm$core$Basics$clamp, 39, 64, 39 + ((1.45 - (area.a0 / area.ap)) * 32)));
	var middle = function (st) {
		return (A4($author$project$View$PondScene$project, st, 0, 8.2, 0).b + A4($author$project$View$PondScene$project, st, 0, -8.2, 0).b) / 2;
	};
	var density = A2(
		$elm$core$Basics$min,
		A2($elm$core$Basics$min, 2, area.dO),
		$elm$core$Basics$sqrt(2600000 / (area.a0 * area.ap)));
	var _v0 = _Utils_Tuple2(
		752,
		(262 * $elm$core$Basics$sin(
			$elm$core$Basics$degrees(pitch))) / $elm$core$Basics$sin(
			$elm$core$Basics$degrees(39)));
	var pondWidth = _v0.a;
	var pondHeight = _v0.b;
	var scale = A2(
		$elm$core$Basics$min,
		area.a0 / pondWidth,
		A2($elm$core$Basics$max, 60, (area.ap - area.is) - area.g_) / pondHeight);
	var target = (area.is + (((area.ap - area.is) - area.g_) / 2)) / scale;
	var _v1 = _Utils_Tuple2(area.a0 / scale, area.ap / scale);
	var w = _v1.a;
	var h = _v1.b;
	var at = function (y) {
		var distance = 43.5;
		var cam = $ianmackenzie$elm_3d_camera$Camera3d$lookAt(
			{
				hk: A3(
					$ianmackenzie$elm_geometry$Point3d$meters,
					0,
					y - (distance * $elm$core$Basics$cos(
						$elm$core$Basics$degrees(pitch))),
					distance * $elm$core$Basics$sin(
						$elm$core$Basics$degrees(pitch))),
				hp: A3($ianmackenzie$elm_geometry$Point3d$meters, 0, y, 0),
				hr: $ianmackenzie$elm_3d_camera$Camera3d$angle(
					$ianmackenzie$elm_units$Angle$radians(
						2 * $elm$core$Basics$atan(
							($elm$core$Basics$tan(
								$elm$core$Basics$degrees(11.75)) * h) / 480))),
				ba: 0,
				e$: $ianmackenzie$elm_geometry$Direction3d$positiveZ
			});
		return {
			cx: cam,
			ap: h,
			ek: A3($elm$core$Basics$clamp, 1, 1.7, 0.85 / scale),
			dP: _Utils_Tuple2(
				$elm$core$Basics$round(area.a0 * density),
				$elm$core$Basics$round(area.ap * density)),
			ba: A2($author$project$View$PondScene$viewProjection, cam, w / h),
			a0: w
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
};
var $author$project$Main$tallToolbar = 204;
var $author$project$Main$tallPondHeight = function (screen) {
	return A2($elm$core$Basics$max, 0.5 * screen.ap, screen.ap - $author$project$Main$tallToolbar);
};
var $author$project$Main$arrange = function (screen) {
	var on = F4(
		function (layout, height, top, bottom) {
			return _Utils_Tuple2(
				layout,
				$author$project$View$PondScene$stage(
					{g_: bottom, ap: height, dO: screen.dO, is: top, a0: screen.a0}));
		});
	return ((_Utils_cmp(screen.a0, 0.95 * screen.ap) < 0) || (screen.a0 < 700)) ? A4(
		on,
		2,
		$author$project$Main$tallPondHeight(screen),
		44,
		8) : ((screen.ap < 600) ? A4(on, 1, screen.ap, 44, 52) : A4(on, 0, screen.ap, 50, 112));
};
var $author$project$Domain$Crayfish$Active = 0;
var $author$project$Domain$Crayfish$Adult = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $author$project$Domain$Water$Full = {$: 0};
var $author$project$Domain$Crayfish$Larger = 1;
var $author$project$Domain$Crayfish$Small = 0;
var $author$project$Domain$Story$Welcome = {$: 0};
var $author$project$Domain$Crayfish$Young = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Crayfish$Smaller = 0;
var $author$project$Domain$Crayfish$get = F2(
	function (cl, _v0) {
		var c = _v0;
		switch (cl.$) {
			case 0:
				switch (cl.a) {
					case 0:
						var _v2 = cl.a;
						return c.aB;
					case 1:
						var _v3 = cl.a;
						return c.au;
					default:
						var _v4 = cl.a;
						return c.ar;
				}
			case 1:
				if (!cl.a) {
					if (!cl.b) {
						var _v5 = cl.a;
						var _v6 = cl.b;
						return c.aC;
					} else {
						var _v7 = cl.a;
						var _v8 = cl.b;
						return c.aD;
					}
				} else {
					if (!cl.b) {
						var _v9 = cl.a;
						var _v10 = cl.b;
						return c.as;
					} else {
						var _v11 = cl.a;
						var _v12 = cl.b;
						return c.at;
					}
				}
			default:
				if (!cl.a) {
					var _v13 = cl.a;
					return c.af;
				} else {
					var _v14 = cl.a;
					return c.ai;
				}
		}
	});
var $author$project$Domain$Crayfish$active = function (c) {
	return A2(
		$author$project$Domain$Crayfish$get,
		A2($author$project$Domain$Crayfish$Adult, 0, 0),
		c) + A2(
		$author$project$Domain$Crayfish$get,
		A2($author$project$Domain$Crayfish$Adult, 1, 0),
		c);
};
var $elm$core$Basics$composeL = F3(
	function (g, f, x) {
		return g(
			f(x));
	});
var $author$project$Domain$Crayfish$isYoung = function (cl) {
	switch (cl.$) {
		case 0:
			return true;
		case 1:
			return false;
		default:
			return false;
	}
};
var $elm$core$Basics$not = _Basics_not;
var $author$project$Domain$Crayfish$isAdult = A2($elm$core$Basics$composeL, $elm$core$Basics$not, $author$project$Domain$Crayfish$isYoung);
var $author$project$Domain$Crayfish$Brooding = function (a) {
	return {$: 2, a: a};
};
var $author$project$Domain$Crayfish$Eggs = 0;
var $author$project$Domain$Crayfish$Hatchlings = 1;
var $author$project$Domain$Crayfish$InBurrow = 1;
var $author$project$Domain$Crayfish$Large = 2;
var $author$project$Domain$Crayfish$Medium = 1;
var $author$project$Domain$Crayfish$foldl = F3(
	function (f, acc, _v0) {
		var c = _v0;
		return A3(
			f,
			$author$project$Domain$Crayfish$Brooding(1),
			c.ai,
			A3(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				c.af,
				A3(
					f,
					A2($author$project$Domain$Crayfish$Adult, 1, 0),
					c.as,
					A3(
						f,
						A2($author$project$Domain$Crayfish$Adult, 0, 0),
						c.aC,
						A3(
							f,
							A2($author$project$Domain$Crayfish$Adult, 1, 1),
							c.at,
							A3(
								f,
								A2($author$project$Domain$Crayfish$Adult, 0, 1),
								c.aD,
								A3(
									f,
									$author$project$Domain$Crayfish$Young(2),
									c.ar,
									A3(
										f,
										$author$project$Domain$Crayfish$Young(1),
										c.au,
										A3(
											f,
											$author$project$Domain$Crayfish$Young(0),
											c.aB,
											acc)))))))));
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
var $author$project$Domain$Crayfish$burrowed = function (c) {
	return A2(
		$author$project$Domain$Crayfish$get,
		A2($author$project$Domain$Crayfish$Adult, 0, 1),
		c) + A2(
		$author$project$Domain$Crayfish$get,
		A2($author$project$Domain$Crayfish$Adult, 1, 1),
		c);
};
var $author$project$Domain$Crayfish$Census = $elm$core$Basics$identity;
var $author$project$Domain$Crayfish$map2 = F3(
	function (f, _v0, _v1) {
		var a = _v0;
		var b = _v1;
		return {
			af: A3(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				a.af,
				b.af),
			ai: A3(
				f,
				$author$project$Domain$Crayfish$Brooding(1),
				a.ai,
				b.ai),
			ar: A3(
				f,
				$author$project$Domain$Crayfish$Young(2),
				a.ar,
				b.ar),
			as: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 0),
				a.as,
				b.as),
			at: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 1),
				a.at,
				b.at),
			au: A3(
				f,
				$author$project$Domain$Crayfish$Young(1),
				a.au,
				b.au),
			aB: A3(
				f,
				$author$project$Domain$Crayfish$Young(0),
				a.aB,
				b.aB),
			aC: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 0),
				a.aC,
				b.aC),
			aD: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 1),
				a.aD,
				b.aD)
		};
	});
var $author$project$Domain$Crayfish$add = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return a + b;
		}));
var $author$project$Domain$Crayfish$empty = {af: 0, ai: 0, ar: 0, as: 0, at: 0, au: 0, aB: 0, aC: 0, aD: 0};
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
var $author$project$Domain$Pond$WaterCell = $elm$core$Basics$identity;
var $elm$core$Basics$ge = _Utils_ge;
var $elm$core$Array$length = function (_v0) {
	var len = _v0.a;
	return len;
};
var $author$project$Domain$Pond$Water = 2;
var $author$project$Domain$Pond$cols = 24;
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
					{I: nodeList, t: nodeListSize, x: jsArray});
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
var $author$project$Domain$Pond$rows = 16;
var $author$project$Domain$Pond$Embankment = 1;
var $author$project$Domain$Pond$Land = 0;
var $elm$core$Basics$modBy = _Basics_modBy;
var $author$project$Domain$Pond$normalizedRadius = F2(
	function (x, y) {
		var fy = ((y + 0.5) - 14) / 13.6;
		var fx = ((x + 0.5) - 12) / 11.8;
		var theta = A2($elm$core$Basics$atan2, fy, fx);
		var wobble = (1 + (0.07 * $elm$core$Basics$sin((3 * theta) + 0.4))) + (0.05 * $elm$core$Basics$sin((7 * theta) + 1.3));
		return $elm$core$Basics$sqrt((fx * fx) + (fy * fy)) * wobble;
	});
var $author$project$Domain$Pond$terrainAt = function (i) {
	var y = (i / $author$project$Domain$Pond$cols) | 0;
	var x = A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i);
	return ((y === 14) && ((x >= 1) && (x <= 22))) ? 1 : (((y <= 13) && (A2($author$project$Domain$Pond$normalizedRadius, x, y) < 1)) ? 2 : 0);
};
var $author$project$Domain$Pond$waterGrid = $elm$core$Array$fromList(
	A2(
		$elm$core$List$filter,
		function (i) {
			return $author$project$Domain$Pond$terrainAt(i) === 2;
		},
		A2($elm$core$List$range, 0, ($author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows) - 1)));
var $author$project$Domain$Pond$waterCellAt = function (k) {
	return ((k >= 0) && (_Utils_cmp(
		k,
		$elm$core$Array$length($author$project$Domain$Pond$waterGrid)) < 0)) ? $elm$core$Maybe$Just(k) : $elm$core$Maybe$Nothing;
};
var $author$project$Domain$WaterMap$foldl = F3(
	function (f, acc, _v0) {
		var values = _v0.b;
		return A3(
			$elm$core$Array$foldl,
			F2(
				function (v, _v1) {
					var k = _v1.a;
					var a = _v1.b;
					var _v2 = $author$project$Domain$Pond$waterCellAt(k);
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
				return A2($author$project$Domain$Crayfish$add, p.g, acc);
			}),
		$author$project$Domain$Crayfish$empty,
		w.n);
};
var $author$project$Domain$Crayfish$juveniles = $author$project$Domain$Crayfish$sumWhere($author$project$Domain$Crayfish$isYoung);
var $elm$core$Basics$always = F2(
	function (a, _v0) {
		return a;
	});
var $author$project$Domain$Crayfish$total = $author$project$Domain$Crayfish$sumWhere(
	$elm$core$Basics$always(true));
var $author$project$Domain$World$crayfishTotals = function (w) {
	var sum = $author$project$Domain$World$crayfishCensus(w);
	return {
		e8: $author$project$Domain$Crayfish$active(sum),
		gX: $author$project$Domain$Crayfish$adultsTotal(sum),
		g$: $author$project$Domain$Crayfish$burrowed(sum),
		cJ: $author$project$Domain$Crayfish$juveniles(sum),
		it: $author$project$Domain$Crayfish$total(sum)
	};
};
var $author$project$Domain$WaterDict$WaterDict = $elm$core$Basics$identity;
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $author$project$Domain$WaterDict$empty = $elm$core$Dict$empty;
var $author$project$Domain$World$emptyMark = {gX: 0, g7: '', cJ: 0, gj: 0, ic: 0, iu: 0, iv: 0, e2: 0};
var $author$project$Domain$Crayfish$set = F3(
	function (cl, v, _v0) {
		var c = _v0;
		switch (cl.$) {
			case 0:
				switch (cl.a) {
					case 0:
						var _v2 = cl.a;
						return _Utils_update(
							c,
							{aB: v});
					case 1:
						var _v3 = cl.a;
						return _Utils_update(
							c,
							{au: v});
					default:
						var _v4 = cl.a;
						return _Utils_update(
							c,
							{ar: v});
				}
			case 1:
				if (!cl.a) {
					if (!cl.b) {
						var _v5 = cl.a;
						var _v6 = cl.b;
						return _Utils_update(
							c,
							{aC: v});
					} else {
						var _v7 = cl.a;
						var _v8 = cl.b;
						return _Utils_update(
							c,
							{aD: v});
					}
				} else {
					if (!cl.b) {
						var _v9 = cl.a;
						var _v10 = cl.b;
						return _Utils_update(
							c,
							{as: v});
					} else {
						var _v11 = cl.a;
						var _v12 = cl.b;
						return _Utils_update(
							c,
							{at: v});
					}
				}
			default:
				if (!cl.a) {
					var _v13 = cl.a;
					return _Utils_update(
						c,
						{af: v});
				} else {
					var _v14 = cl.a;
					return _Utils_update(
						c,
						{ai: v});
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
var $author$project$Domain$Natives$initial = {dq: 0, dr: 80, dw: 70, dG: 40, dI: 60, d_: 150, d2: 6};
var $author$project$Domain$Water$Clarity = $elm$core$Basics$identity;
var $author$project$Domain$Water$initialClarity = {cZ: 0, be: 0.5};
var $author$project$Domain$Management$DerbyDays = 0;
var $author$project$Domain$Management$DigDays = 1;
var $author$project$Domain$Management$chargeSpec = function (charged) {
	if (!charged) {
		return {b5: 1, cV: 21};
	} else {
		return {b5: 3, cV: 2};
	}
};
var $author$project$Domain$Management$full = function (charged) {
	return {
		cb: 0,
		aW: $author$project$Domain$Management$chargeSpec(charged).b5
	};
};
var $author$project$Domain$Management$initialCrew = {
	$7: $author$project$Domain$Management$full(0),
	dp: $author$project$Domain$Management$full(1),
	e2: 3
};
var $elm$random$Random$Seed = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $elm$core$Bitwise$shiftRightZfBy = _Bitwise_shiftRightZfBy;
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
var $author$project$Domain$WaterMap$WaterMap = F2(
	function (a, b) {
		return {$: 0, a: a, b: b};
	});
var $author$project$Domain$Pond$anyWaterCell = 0;
var $author$project$Domain$Pond$waterCells = A2(
	$elm$core$List$map,
	$elm$core$Basics$identity,
	A2(
		$elm$core$List$range,
		0,
		$elm$core$Array$length($author$project$Domain$Pond$waterGrid) - 1));
var $author$project$Domain$WaterMap$initialize = function (f) {
	return A2(
		$author$project$Domain$WaterMap$WaterMap,
		f($author$project$Domain$Pond$anyWaterCell),
		$elm$core$Array$fromList(
			A2($elm$core$List$map, f, $author$project$Domain$Pond$waterCells)));
};
var $author$project$Domain$Crayfish$mateChance = function (pondAdults) {
	return (pondAdults < 1.5) ? 0 : ((pondAdults - 1) / pondAdults);
};
var $author$project$Domain$Crayfish$matedShare = function (pondAdults) {
	return 0.5 * $author$project$Domain$Crayfish$mateChance(pondAdults);
};
var $author$project$Domain$World$noCatch = {bK: 0, bQ: 0, bZ: 0, b0: 0, b7: 0, iv: 0};
var $author$project$Domain$Disturbance$Disturbance = $elm$core$Basics$identity;
var $author$project$Domain$Disturbance$none = $author$project$Domain$WaterDict$empty;
var $author$project$Domain$Pond$plantCeiling = function (t) {
	return (t.cu < 0.6) ? 1.0 : ((t.cu < 1.1) ? 0.6 : 0.15);
};
var $author$project$Domain$WaterMap$sum = function (f) {
	return A2(
		$author$project$Domain$WaterMap$foldl,
		F3(
			function (_v0, v, acc) {
				return acc + f(v);
			}),
		0);
};
var $author$project$Domain$Pond$waterTileCount = $elm$core$Array$length($author$project$Domain$Pond$waterGrid);
var $author$project$Domain$World$plantCover = function (w) {
	return A2(
		$author$project$Domain$WaterMap$sum,
		function ($) {
			return $.eK;
		},
		w.n) / $author$project$Domain$Pond$waterTileCount;
};
var $author$project$Domain$Calendar$daysElapsed = function (_v0) {
	var d = _v0;
	return d;
};
var $elm$core$Basics$pow = _Basics_pow;
var $author$project$Domain$Water$transparency = function (_v0) {
	var c = _v0;
	return 15 + (135 * A2($elm$core$Basics$pow, 1 - c.be, 1.5));
};
var $author$project$Domain$World$transparency = function (w) {
	return $author$project$Domain$Water$transparency(w.aN);
};
var $author$project$Domain$World$recordSnapshot = function (w) {
	var census = $author$project$Domain$World$crayfishCensus(w);
	return _Utils_update(
		w,
		{
			cI: A2(
				$elm$core$List$cons,
				{
					ec: w.ec,
					bJ: w.bJ,
					g: census,
					a3: $author$project$Domain$Calendar$daysElapsed(w.g7),
					hS: w.hS,
					gj: $author$project$Domain$World$plantCover(w),
					iu: $author$project$Domain$World$transparency(w)
				},
				w.cI)
		});
};
var $author$project$Domain$Calendar$startOffset = 120;
var $author$project$Domain$Calendar$dayOfYear = function (_v0) {
	var d = _v0;
	return A2($elm$core$Basics$modBy, 365, d + $author$project$Domain$Calendar$startOffset);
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
var $elm$core$List$head = function (list) {
	if (list.b) {
		var x = list.a;
		var xs = list.b;
		return $elm$core$Maybe$Just(x);
	} else {
		return $elm$core$Maybe$Nothing;
	}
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
				return ns.dI;
			case 1:
				return ns.dw;
			case 2:
				return ns.dG;
			case 3:
				return ns.dq;
			case 4:
				return ns.d2;
			case 5:
				return ns.dr;
			default:
				return ns.d_;
		}
	});
var $elm$core$List$sum = function (numbers) {
	return A3($elm$core$List$foldl, $elm$core$Basics$add, 0, numbers);
};
var $author$project$Domain$Natives$target = function (n) {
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
};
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
					A2($author$project$Domain$Natives$get, n, $author$project$Domain$Natives$initial),
					$author$project$Domain$Natives$target(n),
					A2($author$project$Domain$Natives$get, n, w.hS));
			},
			$author$project$Domain$Natives$all));
	return ((A3(
		part,
		w.d$,
		0.35,
		$author$project$Domain$World$plantCover(w)) + natives) + (2 * A3(
		part,
		60,
		120,
		$author$project$Domain$World$transparency(w)))) / (3 + $elm$core$List$length($author$project$Domain$Natives$all));
};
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
var $author$project$Domain$World$markNow = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return {
		gX: $elm$core$Basics$round(t.gX),
		g7: $author$project$Domain$Calendar$formatDay(w.g7),
		cJ: $elm$core$Basics$round(t.cJ),
		gj: $elm$core$Basics$round(
			$author$project$Domain$World$plantCover(w) * 100),
		ic: $elm$core$Basics$round(
			$author$project$Domain$World$recovery(w) * 100),
		iu: $elm$core$Basics$round(
			$author$project$Domain$World$transparency(w)),
		iv: $author$project$Domain$WaterDict$size(w.iv),
		e2: w.ac.e2
	};
};
var $author$project$Domain$World$seasonStartOf = function (w) {
	return {
		dg: w.dg,
		a3: $author$project$Domain$Calendar$daysElapsed(w.g7),
		cQ: $author$project$Domain$World$markNow(w),
		hS: w.hS,
		gj: $author$project$Domain$World$plantCover(w)
	};
};
var $author$project$Domain$Calendar$Date = $elm$core$Basics$identity;
var $author$project$Domain$Calendar$start = 0;
var $author$project$Domain$Story$BroodReleased = function (a) {
	return {$: 6, a: a};
};
var $author$project$Domain$Pond$Exposed = {$: 1};
var $author$project$Domain$Story$NativeReturned = function (a) {
	return {$: 18, a: a};
};
var $author$project$Domain$Pond$Offshore = 2;
var $author$project$Domain$Story$SeedBankSprouts = {$: 11};
var $author$project$Domain$Management$SetTrap = function (a) {
	return {$: 1, a: a};
};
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
var $author$project$Domain$Water$drainDays = 5;
var $author$project$Domain$Water$dryDays = 21;
var $author$project$Domain$Water$refillDays = 25;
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
var $author$project$Domain$Pond$Cell = $elm$core$Basics$identity;
var $elm$core$Bitwise$and = _Bitwise_and;
var $elm$core$Array$bitMask = 4294967295 >>> (32 - $elm$core$Array$shiftStep);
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
var $author$project$Domain$Pond$cellOf = function (_v0) {
	var k = _v0;
	return A2(
		$elm$core$Maybe$withDefault,
		0,
		A2($elm$core$Array$get, k, $author$project$Domain$Pond$waterGrid));
};
var $author$project$Domain$Pond$centroid = function () {
	var n = A2(
		$elm$core$Basics$max,
		1,
		$elm$core$Array$length($author$project$Domain$Pond$waterGrid));
	return A3(
		$elm$core$Array$foldl,
		F2(
			function (g, acc) {
				return {
					cq: acc.cq + (A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, g) / n),
					cr: acc.cr + (((g / $author$project$Domain$Pond$cols) | 0) / n)
				};
			}),
		{cq: 0, cr: 0},
		$author$project$Domain$Pond$waterGrid);
}();
var $author$project$Domain$Pond$bearing = function (wc) {
	var _v0 = $author$project$Domain$Pond$cellOf(wc);
	var i = _v0;
	var a = A2(
		$elm$core$Basics$atan2,
		((i / $author$project$Domain$Pond$cols) | 0) - $author$project$Domain$Pond$centroid.cr,
		A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i) - $author$project$Domain$Pond$centroid.cq);
	return (a < 0) ? (a + (2 * $elm$core$Basics$pi)) : a;
};
var $author$project$Domain$Crayfish$adultsOf = F2(
	function (st, c) {
		return A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, st, 0),
			c) + A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, st, 1),
			c);
	});
var $author$project$Domain$Crayfish$broodDegreeDays = {af: 480, ai: 742};
var $author$project$Domain$Crayfish$development = F2(
	function (degreeDays, temperature) {
		return A3(
			$elm$core$Basics$clamp,
			0,
			0.4,
			A2($elm$core$Basics$max, 0, temperature) / degreeDays);
	});
var $author$project$Domain$Crayfish$hatchSuccess = 0.3;
var $author$project$Domain$Crayfish$spawnWindows = _List_fromArray(
	[
		{bX: 205, gz: 1, cm: 300}
	]);
var $author$project$Domain$Crayfish$spawnRate = function (doy) {
	return $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (w) {
				return w.gz / ((w.cm - w.bX) + 1);
			},
			A2(
				$elm$core$List$filter,
				function (w) {
					return (_Utils_cmp(doy, w.bX) > -1) && (_Utils_cmp(doy, w.cm) < 1);
				},
				$author$project$Domain$Crayfish$spawnWindows)));
};
var $author$project$Domain$Crayfish$brood = F3(
	function (h, _v0, c) {
		var mated = _v0.hN;
		var gathering = _v0.hs;
		var released = A2(
			$author$project$Domain$Crayfish$get,
			$author$project$Domain$Crayfish$Brooding(1),
			c) * A2($author$project$Domain$Crayfish$development, $author$project$Domain$Crayfish$broodDegreeDays.ai, h.bw);
		var free = $author$project$Domain$Crayfish$active(c) + $author$project$Domain$Crayfish$burrowed(c);
		var smallShare = (free > 0) ? (A2($author$project$Domain$Crayfish$adultsOf, 0, c) / free) : 0.5;
		var spawning = function () {
			var _v1 = _Utils_Tuple2(h.bV, h.dZ);
			_v1$2:
			while (true) {
				if (!_v1.a.$) {
					switch (_v1.b) {
						case 0:
							var _v2 = _v1.b;
							return A2(
								$elm$core$Basics$min,
								0.5 * free,
								((free * mated) * gathering) * $author$project$Domain$Crayfish$spawnRate(h.ee));
						case 1:
							var _v3 = _v1.b;
							return A2(
								$elm$core$Basics$min,
								0.5 * free,
								((free * mated) * gathering) * $author$project$Domain$Crayfish$spawnRate(h.ee));
						default:
							break _v1$2;
					}
				} else {
					break _v1$2;
				}
			}
			return 0;
		}();
		var taken = function (cl) {
			return (free > 0) ? ((spawning * A2($author$project$Domain$Crayfish$get, cl, c)) / free) : 0;
		};
		var eggs = A2(
			$author$project$Domain$Crayfish$get,
			$author$project$Domain$Crayfish$Brooding(0),
			c);
		var eggsOut = eggs * A2($author$project$Domain$Crayfish$development, $author$project$Domain$Crayfish$broodDegreeDays.af, h.bw);
		var hatched = eggsOut * $author$project$Domain$Crayfish$hatchSuccess;
		var dropped = eggsOut - hatched;
		return _Utils_Tuple2(
			A3(
				$author$project$Domain$Crayfish$update,
				$author$project$Domain$Crayfish$Brooding(1),
				function (v) {
					return (v + hatched) - released;
				},
				A3(
					$author$project$Domain$Crayfish$update,
					$author$project$Domain$Crayfish$Brooding(0),
					function (v) {
						return ((v + spawning) - hatched) - dropped;
					},
					A3(
						$author$project$Domain$Crayfish$update,
						A2($author$project$Domain$Crayfish$Adult, 1, 1),
						function (v) {
							return (v - taken(
								A2($author$project$Domain$Crayfish$Adult, 1, 1))) + ((dropped + released) * (1 - smallShare));
						},
						A3(
							$author$project$Domain$Crayfish$update,
							A2($author$project$Domain$Crayfish$Adult, 0, 1),
							function (v) {
								return (v - taken(
									A2($author$project$Domain$Crayfish$Adult, 0, 1))) + ((dropped + released) * smallShare);
							},
							A3(
								$author$project$Domain$Crayfish$update,
								A2($author$project$Domain$Crayfish$Adult, 1, 0),
								function (v) {
									return v - taken(
										A2($author$project$Domain$Crayfish$Adult, 1, 0));
								},
								A3(
									$author$project$Domain$Crayfish$update,
									A2($author$project$Domain$Crayfish$Adult, 0, 0),
									function (v) {
										return v - taken(
											A2($author$project$Domain$Crayfish$Adult, 0, 0));
									},
									c)))))),
			released);
	});
var $elm$core$Basics$neq = _Utils_notEqual;
var $author$project$Domain$Crayfish$burrow = F2(
	function (h, c) {
		var rateOut = function () {
			var _v1 = h.bV;
			if (_v1.$ === 1) {
				return 0;
			} else {
				return ((h.bw >= 13) && (!h.ef)) ? (0.08 * h.d4) : 0;
			}
		}();
		var nearBank = h.dZ !== 2;
		var drying = function () {
			var _v0 = h.bV;
			if (_v0.$ === 1) {
				return nearBank ? 0.35 : 0.15;
			} else {
				var depth = _v0.a;
				return (h.ef && (depth < 0.3)) ? 0.08 : 0;
			}
		}();
		var coldness = (h.bw < 10) ? 0.06 : ((h.bw < 13) ? 0.02 : 0);
		var bankFactor = nearBank ? 1 : 0.5;
		var rateIn = A2($elm$core$Basics$min, 0.9, (coldness * bankFactor) + drying);
		var move = F2(
			function (st, c_) {
				var goingIn = A2(
					$author$project$Domain$Crayfish$get,
					A2($author$project$Domain$Crayfish$Adult, st, 0),
					c_) * rateIn;
				var comingOut = A2(
					$author$project$Domain$Crayfish$get,
					A2($author$project$Domain$Crayfish$Adult, st, 1),
					c_) * rateOut;
				return A3(
					$author$project$Domain$Crayfish$update,
					A2($author$project$Domain$Crayfish$Adult, st, 1),
					function (v) {
						return (v + goingIn) - comingOut;
					},
					A3(
						$author$project$Domain$Crayfish$update,
						A2($author$project$Domain$Crayfish$Adult, st, 0),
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
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $author$project$Domain$Water$consolidate = function (_v0) {
	var c = _v0;
	return _Utils_update(
		c,
		{cZ: 1});
};
var $author$project$Domain$World$crayfishDensity = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return (t.e8 + (0.3 * t.cJ)) / $author$project$Domain$Pond$waterTileCount;
};
var $author$project$Domain$Crayfish$adultGrowthDays = 180;
var $author$project$Domain$Crayfish$maturationDays = 45;
var $author$project$Domain$Crayfish$preyFactor = function (size) {
	switch (size) {
		case 0:
			return 1;
		case 1:
			return 0.7;
		default:
			return 0.4;
	}
};
var $author$project$Domain$Crayfish$sizes = _List_fromArray(
	[0, 1, 2]);
var $author$project$Domain$Crayfish$demography = F2(
	function (h, c) {
		var youngHere = $author$project$Domain$Crayfish$juveniles(c);
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (h.bw - 15) / 10);
		var upsizing = (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 0, 0),
			c) * warmth) / $author$project$Domain$Crayfish$adultGrowthDays;
		var submerged = function () {
			var _v2 = h.bV;
			if (_v2.$ === 1) {
				return false;
			} else {
				return true;
			}
		}();
		var refuge = 1 + (4 * h.eK);
		var growth = ($elm$core$List$length($author$project$Domain$Crayfish$sizes) * warmth) / $author$project$Domain$Crayfish$maturationDays;
		var maturation = A2(
			$author$project$Domain$Crayfish$get,
			$author$project$Domain$Crayfish$Young(2),
			c) * growth;
		var grownFrom = function (size) {
			switch (size) {
				case 0:
					return 0;
				case 1:
					return A2(
						$author$project$Domain$Crayfish$get,
						$author$project$Domain$Crayfish$Young(0),
						c) * growth;
				default:
					return A2(
						$author$project$Domain$Crayfish$get,
						$author$project$Domain$Crayfish$Young(1),
						c) * growth;
			}
		};
		var burrowMortality = 0.0006 + function () {
			var _v0 = h.bV;
			if (_v0.$ === 1) {
				return (h.dZ === 2) ? 0.012 : 0.002;
			} else {
				return 0;
			}
		}();
		var adultsHere = $author$project$Domain$Crayfish$adultsTotal(c);
		var act = h.d4;
		var broodingMortality = burrowMortality + ((0.0004 * act) * adultsHere);
		var foodShortage = (0.0012 * act) / ((1 + (3 * h.eK)) + ((0.15 * youngHere) / (adultsHere + 1)));
		var adultMortality = (((0.0011 + ((0.0004 * act) * adultsHere)) + foodShortage) + ((0.0004 * act) * h.ec)) + (submerged ? 0 : 0.06);
		var largeActive_ = (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 1, 0),
			c) + upsizing) - (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 1, 0),
			c) * A2($elm$core$Basics$min, 1, adultMortality));
		var smallActive_ = ((A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 0, 0),
			c) + maturation) - upsizing) - (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 0, 0),
			c) * A2($elm$core$Basics$min, 1, adultMortality));
		var juvenileMortality = function (size) {
			return ((((0.003 + (0.008 * act)) + ((((0.006 * act) * adultsHere) / refuge) * $author$project$Domain$Crayfish$preyFactor(size))) + (((0.0006 * act) * youngHere) / refuge)) + (((0.004 * act) * h.ec) * $author$project$Domain$Crayfish$preyFactor(size))) + (submerged ? 0 : 0.25);
		};
		var young_ = function (size) {
			var n = A2(
				$author$project$Domain$Crayfish$get,
				$author$project$Domain$Crayfish$Young(size),
				c);
			return ((n + grownFrom(size)) - (n * growth)) - (n * A2(
				$elm$core$Basics$min,
				1,
				juvenileMortality(size)));
		};
		return $author$project$Domain$Crayfish$fromList(
			_List_fromArray(
				[
					_Utils_Tuple2(
					$author$project$Domain$Crayfish$Young(0),
					A2(
						$elm$core$Basics$max,
						0,
						young_(0))),
					_Utils_Tuple2(
					$author$project$Domain$Crayfish$Young(1),
					A2(
						$elm$core$Basics$max,
						0,
						young_(1))),
					_Utils_Tuple2(
					$author$project$Domain$Crayfish$Young(2),
					A2(
						$elm$core$Basics$max,
						0,
						young_(2))),
					_Utils_Tuple2(
					A2($author$project$Domain$Crayfish$Adult, 0, 0),
					A2($elm$core$Basics$max, 0, smallActive_)),
					_Utils_Tuple2(
					A2($author$project$Domain$Crayfish$Adult, 1, 0),
					A2($elm$core$Basics$max, 0, largeActive_)),
					_Utils_Tuple2(
					A2($author$project$Domain$Crayfish$Adult, 0, 1),
					A2(
						$elm$core$Basics$max,
						0,
						A2(
							$author$project$Domain$Crayfish$get,
							A2($author$project$Domain$Crayfish$Adult, 0, 1),
							c) * (1 - burrowMortality))),
					_Utils_Tuple2(
					A2($author$project$Domain$Crayfish$Adult, 1, 1),
					A2(
						$elm$core$Basics$max,
						0,
						A2(
							$author$project$Domain$Crayfish$get,
							A2($author$project$Domain$Crayfish$Adult, 1, 1),
							c) * (1 - burrowMortality))),
					_Utils_Tuple2(
					$author$project$Domain$Crayfish$Brooding(0),
					A2(
						$elm$core$Basics$max,
						0,
						A2(
							$author$project$Domain$Crayfish$get,
							$author$project$Domain$Crayfish$Brooding(0),
							c) * (1 - A2($elm$core$Basics$min, 1, broodingMortality)))),
					_Utils_Tuple2(
					$author$project$Domain$Crayfish$Brooding(1),
					A2(
						$elm$core$Basics$max,
						0,
						A2(
							$author$project$Domain$Crayfish$get,
							$author$project$Domain$Crayfish$Brooding(1),
							c) * (1 - A2($elm$core$Basics$min, 1, broodingMortality))))
				]));
	});
var $author$project$Domain$Pond$maxDrawdown = 1.4;
var $author$project$Domain$Water$drawdown = function (regime) {
	switch (regime.$) {
		case 0:
			return 0;
		case 1:
			var d = regime.a;
			return ($author$project$Domain$Pond$maxDrawdown * d) / $author$project$Domain$Water$drainDays;
		case 2:
			return $author$project$Domain$Pond$maxDrawdown;
		default:
			var d = regime.a;
			return $author$project$Domain$Pond$maxDrawdown * (1 - (d / $author$project$Domain$Water$refillDays));
	}
};
var $author$project$Domain$Pond$Submerged = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Pond$footing = F2(
	function (drawdown, t) {
		var d = t.cu - drawdown;
		return (d <= 0.03) ? $author$project$Domain$Pond$Exposed : $author$project$Domain$Pond$Submerged(d);
	});
var $author$project$Domain$Water$light = F2(
	function (_v0, foot) {
		var c = _v0;
		if (!foot.$) {
			var d = foot.a;
			return A3($elm$core$Basics$clamp, 0.05, 1, 1 - (c.be * (0.4 + (0.9 * d))));
		} else {
			return 1;
		}
	});
var $author$project$Domain$World$growPlant = F8(
	function (temperature, act, fenced, carp, clarity, t, foot, p) {
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (temperature - 12) / 10);
		var v = p.eK;
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		var carpDamage = ((0.0012 * carp) * act) * v;
		var c = p.g;
		var grazing = fenced ? 0 : ((((0.006 * act) * ($author$project$Domain$Crayfish$active(c) + (0.25 * $author$project$Domain$Crayfish$juveniles(c)))) * v) / (v + 0.05));
		if (foot.$ === 1) {
			return A2($elm$core$Basics$max, 0, v - (0.01 * v));
		} else {
			var growth = A2($author$project$Domain$Water$light, clarity, foot) * ((((0.035 * warmth) * v) * (1 - (v / ceiling))) + ((0.0006 * warmth) * ceiling));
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
			I: _List_Nil,
			t: 0,
			x: A3(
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
					var offset = builder.t * $elm$core$Array$branchFactor;
					var mappedLeaf = $elm$core$Array$Leaf(
						A3($elm$core$Elm$JsArray$indexedMap, func, offset, leaf));
					return {
						I: A2($elm$core$List$cons, mappedLeaf, builder.I),
						t: builder.t + 1,
						x: builder.x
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
		var fallback = _v0.a;
		var values = _v0.b;
		return A2(
			$author$project$Domain$WaterMap$WaterMap,
			A2(f, $author$project$Domain$Pond$anyWaterCell, fallback),
			A2(
				$elm$core$Array$indexedMap,
				F2(
					function (k, v) {
						var _v1 = $author$project$Domain$Pond$waterCellAt(k);
						if (!_v1.$) {
							var c = _v1.a;
							return A2(f, c, v);
						} else {
							return A2(f, $author$project$Domain$Pond$anyWaterCell, v);
						}
					}),
				values));
	});
var $elm$core$List$isEmpty = function (xs) {
	if (!xs.b) {
		return true;
	} else {
		return false;
	}
};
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
var $author$project$Domain$Management$Kaibori = {$: 3};
var $author$project$Domain$Story$KaiboriHarvest = function (a) {
	return {$: 10, a: a};
};
var $author$project$Domain$Crayfish$Unbiased = 0;
var $author$project$Domain$Story$VolunteersJoined = F2(
	function (a, b) {
		return {$: 20, a: a, b: b};
	});
var $author$project$Domain$Crayfish$broodingCatch = function (clutch) {
	if (!clutch) {
		return 0.25;
	} else {
		return 0.5;
	}
};
var $author$project$Domain$Crayfish$sizeFactor = F2(
	function (bias, size) {
		var _v0 = _Utils_Tuple2(bias, size);
		switch (_v0.a) {
			case 0:
				var _v1 = _v0.a;
				return 1;
			case 1:
				switch (_v0.b) {
					case 0:
						var _v2 = _v0.a;
						var _v3 = _v0.b;
						return 0.5;
					case 1:
						var _v4 = _v0.a;
						var _v5 = _v0.b;
						return 1;
					default:
						var _v6 = _v0.a;
						var _v7 = _v0.b;
						return 1.5;
				}
			default:
				switch (_v0.b) {
					case 0:
						var _v8 = _v0.a;
						var _v9 = _v0.b;
						return 0.2;
					case 1:
						var _v10 = _v0.a;
						var _v11 = _v0.b;
						return 1;
					default:
						var _v12 = _v0.a;
						var _v13 = _v0.b;
						return 2.5;
				}
		}
	});
var $author$project$Domain$Crayfish$smallAdultBaited = 0.03;
var $author$project$Domain$Crayfish$statureFactor = F2(
	function (bias, st) {
		var _v0 = _Utils_Tuple2(bias, st);
		if ((_v0.a === 2) && (!_v0.b)) {
			var _v1 = _v0.a;
			var _v2 = _v0.b;
			return $author$project$Domain$Crayfish$smallAdultBaited;
		} else {
			return 1;
		}
	});
var $author$project$Domain$Crayfish$catchRate = F3(
	function (bias, eff, cl) {
		switch (cl.$) {
			case 0:
				var size = cl.a;
				return eff.hI * A2($author$project$Domain$Crayfish$sizeFactor, bias, size);
			case 1:
				if (!cl.b) {
					var st = cl.a;
					var _v1 = cl.b;
					return eff.fa * A2($author$project$Domain$Crayfish$statureFactor, bias, st);
				} else {
					var _v2 = cl.b;
					return 0;
				}
			default:
				var clutch = cl.a;
				return eff.fa * $author$project$Domain$Crayfish$broodingCatch(clutch);
		}
	});
var $author$project$Domain$Crayfish$map = F2(
	function (f, _v0) {
		var c = _v0;
		return {
			af: A2(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				c.af),
			ai: A2(
				f,
				$author$project$Domain$Crayfish$Brooding(1),
				c.ai),
			ar: A2(
				f,
				$author$project$Domain$Crayfish$Young(2),
				c.ar),
			as: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 0),
				c.as),
			at: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 1),
				c.at),
			au: A2(
				f,
				$author$project$Domain$Crayfish$Young(1),
				c.au),
			aB: A2(
				f,
				$author$project$Domain$Crayfish$Young(0),
				c.aB),
			aC: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 0),
				c.aC),
			aD: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 1),
				c.aD)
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
var $author$project$Domain$WaterMap$map = F2(
	function (f, _v0) {
		var fallback = _v0.a;
		var values = _v0.b;
		return A2(
			$author$project$Domain$WaterMap$WaterMap,
			f(fallback),
			A2($elm$core$Array$map, f, values));
	});
var $author$project$Domain$Pond$DamShore = 0;
var $author$project$Domain$Pond$NaturalShore = 1;
var $author$project$Domain$Pond$depthAt = F2(
	function (x, y) {
		var towardDam = 0.5 + (0.5 * (y / 13));
		var r = A2(
			$elm$core$Basics$min,
			1,
			A2($author$project$Domain$Pond$normalizedRadius, x, y));
		return 0.1 + ((1.45 * (1 - r)) * towardDam);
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
var $elm$core$Array$repeat = F2(
	function (n, e) {
		return A2(
			$elm$core$Array$initialize,
			n,
			function (_v0) {
				return e;
			});
	});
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
var $author$project$Domain$Pond$ordinalOfGrid = A3(
	$elm$core$Array$foldl,
	F2(
		function (g, _v0) {
			var k = _v0.a;
			var acc = _v0.b;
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
	$author$project$Domain$Pond$waterGrid).b;
var $author$project$Domain$Pond$makeTile = F2(
	function (terrainArray, i) {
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
			cu: (terrain === 2) ? A2($author$project$Domain$Pond$depthAt, x, y) : 0,
			fh: i,
			gx: i,
			dZ: shore,
			eV: terrain,
			e3: A2(
				$elm$core$Maybe$map,
				$elm$core$Basics$identity,
				A2(
					$elm$core$Maybe$andThen,
					$elm$core$Basics$identity,
					A2($elm$core$Array$get, i, $author$project$Domain$Pond$ordinalOfGrid))),
			cq: x,
			cr: y
		};
	});
var $author$project$Domain$Pond$terrains = A2($elm$core$Array$initialize, $author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows, $author$project$Domain$Pond$terrainAt);
var $author$project$Domain$Pond$firstTile = A2($author$project$Domain$Pond$makeTile, $author$project$Domain$Pond$terrains, 0);
var $author$project$Domain$Pond$tiles = A2(
	$elm$core$Array$initialize,
	$author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows,
	$author$project$Domain$Pond$makeTile($author$project$Domain$Pond$terrains));
var $author$project$Domain$Pond$tileAt = function (_v0) {
	var i = _v0;
	return A2(
		$elm$core$Maybe$withDefault,
		$author$project$Domain$Pond$firstTile,
		A2($elm$core$Array$get, i, $author$project$Domain$Pond$tiles));
};
var $author$project$Domain$Pond$waterTile = A2($elm$core$Basics$composeR, $author$project$Domain$Pond$cellOf, $author$project$Domain$Pond$tileAt);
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
			A2($author$project$Domain$WaterMap$sum, $elm$core$Tuple$second, pairs));
	});
var $author$project$Domain$Natives$set = F3(
	function (n, v, ns) {
		switch (n) {
			case 0:
				return _Utils_update(
					ns,
					{dI: v});
			case 1:
				return _Utils_update(
					ns,
					{dw: v});
			case 2:
				return _Utils_update(
					ns,
					{dG: v});
			case 3:
				return _Utils_update(
					ns,
					{dq: v});
			case 4:
				return _Utils_update(
					ns,
					{d2: v});
			case 5:
				return _Utils_update(
					ns,
					{dr: v});
			default:
				return _Utils_update(
					ns,
					{d_: v});
		}
	});
var $author$project$Domain$Crayfish$sub = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return A2($elm$core$Basics$max, 0, a - b);
		}));
var $author$project$Domain$World$tally = F3(
	function (method, n, c) {
		switch (method.$) {
			case 0:
				switch (method.a) {
					case 0:
						var _v1 = method.a;
						return _Utils_update(
							c,
							{bZ: c.bZ + n});
					case 1:
						var _v2 = method.a;
						return _Utils_update(
							c,
							{b7: c.b7 + n});
					default:
						var _v3 = method.a;
						return _Utils_update(
							c,
							{bK: c.bK + n});
				}
			case 2:
				return _Utils_update(
					c,
					{bQ: c.bQ + n});
			case 1:
				return _Utils_update(
					c,
					{iv: c.iv + n});
			default:
				return _Utils_update(
					c,
					{b0: c.b0 + n});
		}
	});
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
		w.hS,
		$author$project$Domain$Natives$all);
	var dd = $author$project$Domain$Water$drawdown(w.e3);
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
				var c = p.g;
				var caughtHere = A2(
					$author$project$Domain$Crayfish$map,
					F2(
						function (cl, v) {
							return v * A3(
								$author$project$Domain$Crayfish$catchRate,
								0,
								{fa: eff, hI: eff},
								cl);
						}),
					c);
				return _Utils_Tuple2(
					_Utils_update(
						p,
						{
							g: A2($author$project$Domain$Crayfish$sub, c, caughtHere)
						}),
					$author$project$Domain$Crayfish$total(caughtHere));
			}),
		w.n);
	var _v0 = results;
	var patches = _v0.a;
	var harvested = _v0.b;
	var w_ = _Utils_update(
		w,
		{
			ec: 0,
			dg: A3($author$project$Domain$World$tally, $author$project$Domain$Management$Kaibori, harvested, w.dg),
			hS: natives,
			n: patches
		});
	var hidden = $author$project$Domain$World$crayfishTotals(w_).it;
	return _Utils_Tuple2(
		w_,
		_List_fromArray(
			[
				$author$project$Domain$Story$KaiboriHarvest(
				{
					ec: w.ec,
					dg: $elm$core$Basics$round(harvested),
					fy: $elm$core$Basics$round(hidden),
					gG: $elm$core$Basics$round(w.b1),
					iv: $author$project$Domain$WaterDict$size(w.iv)
				}),
				A2($author$project$Domain$Story$VolunteersJoined, 2, 'かいぼりは地域のお祭りのような一大イベントになりました。')
			]));
};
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
var $author$project$Domain$Crayfish$allClasses = _List_fromArray(
	[
		$author$project$Domain$Crayfish$Young(0),
		$author$project$Domain$Crayfish$Young(1),
		$author$project$Domain$Crayfish$Young(2),
		A2($author$project$Domain$Crayfish$Adult, 0, 1),
		A2($author$project$Domain$Crayfish$Adult, 0, 0),
		A2($author$project$Domain$Crayfish$Adult, 1, 1),
		A2($author$project$Domain$Crayfish$Adult, 1, 0),
		$author$project$Domain$Crayfish$Brooding(0),
		$author$project$Domain$Crayfish$Brooding(1)
	]);
var $author$project$Domain$Management$PlainGear = 0;
var $author$project$Domain$Trap$strongBait = function (gear) {
	return !(!gear);
};
var $author$project$Domain$Trap$lureBoost = function (_v0) {
	var t = _v0;
	return $author$project$Domain$Trap$strongBait(t.dy) ? 1.6 : 1;
};
var $author$project$Domain$Trap$siting = function (_v0) {
	var shore = _v0.dZ;
	var depth = _v0.fo;
	if (shore === 2) {
		return (depth < 0.5) ? 0.5 : ((depth < 1.0) ? 0.3 : 0.15);
	} else {
		return 1;
	}
};
var $author$project$Domain$Trap$NoEffect = 1;
var $author$project$Domain$Trap$SmallOnesAvoid = 0;
var $author$project$Domain$Trap$spec = function (k) {
	if (!k) {
		return {da: 20, db: 0.6, aM: 30, dl: 0, dz: 10, dA: 0.04, dR: 2.5, dV: 0};
	} else {
		return {da: 60, db: 0.5, aM: 200, dl: 1, dz: 40, dA: 0.01, dR: 8, dV: 1};
	}
};
var $author$project$Domain$Trap$attraction = F3(
	function (act, place, trap) {
		var t = trap;
		return 1 + ((($author$project$Domain$Trap$spec(t.b2).dR * act) * $author$project$Domain$Trap$lureBoost(trap)) * $author$project$Domain$Trap$siting(place));
	});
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
var $author$project$Domain$Pond$ordinal = function (_v0) {
	var k = _v0;
	return k;
};
var $author$project$Domain$WaterDict$get = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$get,
			$author$project$Domain$Pond$ordinal(c),
			d);
	});
var $author$project$Domain$WaterMap$get = F2(
	function (c, _v0) {
		var fallback = _v0.a;
		var values = _v0.b;
		return A2(
			$elm$core$Maybe$withDefault,
			fallback,
			A2(
				$elm$core$Array$get,
				$author$project$Domain$Pond$ordinal(c),
				values));
	});
var $author$project$Domain$Pond$cellAt = F2(
	function (x, y) {
		return ((x < 0) || ((y < 0) || ((_Utils_cmp(x, $author$project$Domain$Pond$cols) > -1) || (_Utils_cmp(y, $author$project$Domain$Pond$rows) > -1)))) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just((y * $author$project$Domain$Pond$cols) + x);
	});
var $author$project$Domain$Pond$offset = F2(
	function (_v0, _v1) {
		var dx = _v0.a;
		var dy = _v0.b;
		var i = _v1;
		return A2(
			$author$project$Domain$Pond$cellAt,
			A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i) + dx,
			((i / $author$project$Domain$Pond$cols) | 0) + dy);
	});
var $author$project$Domain$Pond$water = function (cell) {
	return $author$project$Domain$Pond$tileAt(cell).e3;
};
var $author$project$Domain$Pond$neighborTable = A2(
	$elm$core$Array$map,
	function (g) {
		return A2(
			$elm$core$List$filterMap,
			function (d) {
				return A2(
					$elm$core$Maybe$andThen,
					$author$project$Domain$Pond$water,
					A2($author$project$Domain$Pond$offset, d, g));
			},
			_List_fromArray(
				[
					_Utils_Tuple2(0, -1),
					_Utils_Tuple2(0, 1),
					_Utils_Tuple2(-1, 0),
					_Utils_Tuple2(1, 0)
				]));
	},
	$author$project$Domain$Pond$waterGrid);
var $author$project$Domain$Pond$neighbors = function (_v0) {
	var k = _v0;
	return A2(
		$elm$core$Maybe$withDefault,
		_List_Nil,
		A2($elm$core$Array$get, k, $author$project$Domain$Pond$neighborTable));
};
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
var $author$project$Domain$World$move = F5(
	function (act, dd, fenced, traps, patches) {
		var weightsFor = function (lured) {
			return A2(
				$author$project$Domain$WaterMap$indexedMap,
				F2(
					function (c, p) {
						var t = $author$project$Domain$Pond$waterTile(c);
						var _v9 = _Utils_Tuple2(
							A2($elm$core$List$member, c, fenced),
							A2($author$project$Domain$Pond$footing, dd, t));
						if (_v9.a) {
							return 0;
						} else {
							if (_v9.b.$ === 1) {
								var _v10 = _v9.b;
								return 0;
							} else {
								var depth = _v9.b.a;
								return (($author$project$Domain$World$zonePreference(depth) * (1 + (1.5 * p.eK))) * $author$project$Domain$World$shoreBonus(t.dZ)) * function () {
									var _v11 = _Utils_Tuple2(
										lured,
										A2($author$project$Domain$WaterDict$get, c, traps));
									if (_v11.a && (!_v11.b.$)) {
										var trap = _v11.b.a;
										return A3(
											$author$project$Domain$Trap$attraction,
											act,
											{fo: depth, dZ: t.dZ},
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
					if (!cl.b) {
						var _v5 = cl.b;
						return $elm$core$Maybe$Just(0.6);
					} else {
						var _v6 = cl.b;
						return $elm$core$Maybe$Nothing;
					}
				default:
					if (!cl.a) {
						var _v7 = cl.a;
						return $elm$core$Maybe$Nothing;
					} else {
						var _v8 = cl.a;
						return $elm$core$Maybe$Just(0.2);
					}
			}
		};
		var fieldFor = function (lured) {
			var weights = weightsFor(lured);
			var weightOf = function (c) {
				return A2($author$project$Domain$WaterMap$get, c, weights);
			};
			return {
				gc: $author$project$Domain$WaterMap$initialize(
					function (c) {
						return $elm$core$List$sum(
							A2(
								$elm$core$List$map,
								weightOf,
								$author$project$Domain$Pond$neighbors(c)));
					}),
				e5: weightOf
			};
		};
		var luredField = fieldFor(true);
		var plainField = fieldFor(false);
		var pulledBy = function (cl) {
			if ((cl.$ === 1) && (!cl.a)) {
				var _v3 = cl.a;
				return plainField;
			} else {
				return luredField;
			}
		};
		var exposedAt = function (c) {
			return !luredField.e5(c);
		};
		var fraction = F2(
			function (base, c) {
				return exposedAt(c) ? 0.9 : (base * act);
			});
		var diffuse = F3(
			function (_v1, base, field_) {
				var weightOf = _v1.e5;
				var neighborWeight = _v1.gc;
				return $author$project$Domain$WaterMap$initialize(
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
											return $.g;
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
							g: A3(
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
								p.g,
								moving)
						});
				}),
			patches);
	});
var $author$project$Domain$Water$stepClarity = F2(
	function (d, _v0) {
		var c = _v0;
		var target = function () {
			var _v1 = d.gr;
			switch (_v1.$) {
				case 1:
					return 0.9;
				case 2:
					return c.be;
				case 3:
					return 0.7;
				default:
					return A3($elm$core$Basics$clamp, 0.05, 1, (((0.35 * (1 - (0.6 * c.cZ))) + (((0.6 * d.d4) * d.dk) / (d.dk + 4))) + ((0.35 * d.ec) / (d.ec + 3))) - (0.55 * d.gj));
			}
		}();
		return {
			cZ: A2($elm$core$Basics$max, 0, c.cZ - (1 / (3 * 365))),
			be: c.be + (0.04 * (target - c.be))
		};
	});
var $author$project$Domain$World$murkiness = F2(
	function (act, w) {
		return _Utils_update(
			w,
			{
				aN: A2(
					$author$project$Domain$Water$stepClarity,
					{
						d4: act,
						ec: w.ec,
						dk: $author$project$Domain$World$crayfishDensity(w),
						gj: $author$project$Domain$World$plantCover(w),
						gr: w.e3
					},
					w.aN)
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
var $author$project$Domain$Crayfish$broodSize = {hz: 400, hL: 200};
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
var $author$project$Domain$WaterMap$set = F3(
	function (c, v, _v0) {
		var fallback = _v0.a;
		var values = _v0.b;
		return A2(
			$author$project$Domain$WaterMap$WaterMap,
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
var $author$project$Domain$World$releaseBroods = F3(
	function (dd, mothers, patches) {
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
				$author$project$Domain$Pond$waterCells));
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
						A2($elm$random$Random$float, $author$project$Domain$Crayfish$broodSize.hL, $author$project$Domain$Crayfish$broodSize.hz)));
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
								g: A3(
									$author$project$Domain$Crayfish$update,
									$author$project$Domain$Crayfish$Young(0),
									$elm$core$Basics$add(n),
									p.g)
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
	var r = $author$project$Domain$Trap$spec(k).dV;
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
		var _v1 = _Utils_Tuple2(t.dy, cl);
		_v1$2:
		while (true) {
			if (_v1.a === 2) {
				switch (_v1.b.$) {
					case 1:
						if (!_v1.b.a) {
							var _v2 = _v1.a;
							var _v3 = _v1.b;
							var _v4 = _v3.a;
							return 2.5;
						} else {
							break _v1$2;
						}
					case 0:
						var _v5 = _v1.a;
						return 1.9;
					default:
						break _v1$2;
				}
			} else {
				break _v1$2;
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
			1 - (($author$project$Domain$Crayfish$adultsTotal(inside) + (0.3 * $author$project$Domain$Crayfish$juveniles(inside))) / $author$project$Domain$Trap$spec(t.b2).aM));
	});
var $author$project$Domain$Trap$fish = F4(
	function (activity, place, _v0, trap) {
		var inside = _v0.hE;
		var here = _v0.hx;
		var t = trap;
		var share = F2(
			function (part, whole) {
				return (whole > 0) ? (part / whole) : 0;
			});
		var s = $author$project$Domain$Trap$spec(t.b2);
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
							{fa: s.db, hI: s.dA},
							cl) * A2($author$project$Domain$Trap$meshFactor, trap, cl))) * k));
				}),
			here);
		var willingAdults = $author$project$Domain$Crayfish$adultsTotal(willing);
		var ca = A2(
			$elm$core$Basics$min,
			s.da * A2($author$project$Domain$Trap$room, inside, trap),
			willingAdults);
		var deterrence = function () {
			var _v1 = s.dl;
			if (!_v1) {
				return A2(
					$elm$core$Basics$pow,
					$elm$core$Basics$e,
					(-(ca + $author$project$Domain$Crayfish$adultsTotal(inside))) / 3);
			} else {
				return 1;
			}
		}();
		var willingYoung = $author$project$Domain$Crayfish$juveniles(willing) * deterrence;
		var cj = A2(
			$elm$core$Basics$min,
			s.dz * A2($author$project$Domain$Trap$room, inside, trap),
			willingYoung);
		return A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return $author$project$Domain$Crayfish$isAdult(cl) ? (v * A2(share, ca, willingAdults)) : ((v * deterrence) * A2(share, cj, willingYoung));
				}),
			willing);
	});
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
				function (k, v, a) {
					var _v1 = $author$project$Domain$Pond$waterCellAt(k);
					if (!_v1.$) {
						var c = _v1.a;
						return A3(f, c, v, a);
					} else {
						return a;
					}
				}),
			acc,
			d);
	});
var $author$project$Domain$Trap$kind = function (_v0) {
	var t = _v0;
	return t.b2;
};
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
							fo: depth,
							dZ: $author$project$Domain$Pond$waterTile(wc).dZ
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
										{hx: p.g, hE: inside},
										trap);
									return _Utils_Tuple2(
										A3(
											$author$project$Domain$WaterMap$set,
											cell,
											_Utils_update(
												p,
												{
													g: A2($author$project$Domain$Crayfish$sub, p.g, entered)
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
								_Utils_Tuple3(
									wc,
									$author$project$Domain$Trap$kind(trap),
									$author$project$Domain$Crayfish$total(got)),
								landed));
					}
				}),
			_Utils_Tuple2(patches, _List_Nil),
			traps);
	});
var $author$project$Domain$Shop$Goods = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Shop$Tub = 2;
var $author$project$Domain$World$boughtCount = F2(
	function (ware, w) {
		return $elm$core$List$length(
			A2(
				$elm$core$List$filter,
				$elm$core$Basics$eq(ware),
				w.cw));
	});
var $author$project$Domain$Shop$tubDragonfly = 3;
var $author$project$Domain$Shop$tubScorpion = 0.03;
var $author$project$Domain$World$shelter = F2(
	function (doy, w) {
		var tubs = A2(
			$author$project$Domain$World$boughtCount,
			$author$project$Domain$Shop$Goods(2),
			w);
		var bump = F3(
			function (_native, more, natives) {
				return A3(
					$author$project$Domain$Natives$set,
					_native,
					A2($author$project$Domain$Natives$get, _native, natives) + more,
					natives);
			});
		return ((doy < 130) || (doy > 230)) ? w.hS : A3(
			bump,
			4,
			$author$project$Domain$Shop$tubScorpion * tubs,
			A3(bump, 5, $author$project$Domain$Shop$tubDragonfly * tubs, w.hS));
	});
var $elm$core$List$sortBy = _List_sortBy;
var $author$project$Domain$World$sprout = F2(
	function (t, p) {
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		return (ceiling >= 0.6) ? _Utils_update(
			p,
			{
				eK: A2($elm$core$Basics$min, ceiling, p.eK + (0.12 * ceiling))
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
				aJ: _Utils_Tuple2(120, 250),
				aK: 0.002,
				aL: $author$project$Domain$Natives$Eaten(0.004),
				aM: 1500,
				aR: 0.035,
				am: 0,
				az: 0.9,
				aU: 12
			};
		case 1:
			return {
				aJ: _Utils_Tuple2(100, 170),
				aK: 0.0005,
				aL: $author$project$Domain$Natives$BroodOnly(0.35),
				aM: 300,
				aR: 0.05,
				am: 0,
				az: 0.5,
				aU: 20
			};
		case 2:
			return {
				aJ: _Utils_Tuple2(130, 220),
				aK: 0.002,
				aL: $author$project$Domain$Natives$Eaten(0.0025),
				aM: 600,
				aR: 0.02,
				am: 0,
				az: 0.3,
				aU: 15
			};
		case 3:
			return {
				aJ: _Utils_Tuple2(130, 230),
				aK: 0.003,
				aL: $author$project$Domain$Natives$Eaten(0.006),
				aM: 60,
				aR: 0.025,
				am: 0.034,
				az: 0.9,
				aU: 3
			};
		case 4:
			return {
				aJ: _Utils_Tuple2(130, 230),
				aK: 0.002,
				aL: $author$project$Domain$Natives$Eaten(0.004),
				aM: 150,
				aR: 0.02,
				am: 0.006,
				az: 0.95,
				aU: 5
			};
		case 5:
			return {
				aJ: _Utils_Tuple2(120, 270),
				aK: 0.003,
				aL: $author$project$Domain$Natives$Eaten(0.006),
				aM: 3000,
				aR: 0.05,
				am: 1.0,
				az: 0.5,
				aU: 40
			};
		default:
			return {
				aJ: _Utils_Tuple2(140, 240),
				aK: 0.006,
				aL: $author$project$Domain$Natives$Eaten(0.0035),
				aM: 2000,
				aR: 0.02,
				am: 0,
				az: 0.3,
				aU: 30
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
		var habitat = (1 - pr.az) + (pr.az * A2($elm$core$Basics$min, 1, p.gj / 0.35));
		var exposure = (count * count) / (count + pr.aU);
		var crayfishPressure = p.dk * p.d4;
		var capacity = A2($elm$core$Basics$max, 1, pr.aM * habitat);
		var breeding = p.gR && A2($author$project$Domain$Natives$inWindow, pr.aJ, p.ee);
		var baseline = 0.0007 * count;
		var _v0 = function () {
			if (($author$project$Domain$Natives$mobility(n) === 1) && breeding) {
				if (pr.am >= 1) {
					return _Utils_Tuple3(pr.am * habitat, false, seed);
				} else {
					var welcoming = (habitat > 0.6) && (p.dk < 1.5);
					var _v1 = A2(
						$elm$random$Random$step,
						A2($elm$random$Random$float, 0, 1),
						seed);
					var roll = _v1.a;
					var s = _v1.b;
					return (welcoming && ((_Utils_cmp(
						count,
						$author$project$Domain$Natives$target(n)) < 0) && (_Utils_cmp(roll, pr.am) < 0))) ? _Utils_Tuple3(2, count < 1, s) : _Utils_Tuple3(0, false, s);
				}
			} else {
				return _Utils_Tuple3(0, false, seed);
			}
		}();
		var immigrants = _v0.a;
		var arrived = _v0.b;
		var seed_ = _v0.c;
		var _v2 = function () {
			var _v3 = pr.aL;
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
		var predation = (((adultRate * p.dk) + (pr.aK * p.ec)) * p.d4) * exposure;
		var growth = breeding ? (((pr.aR * broodSurvival) * count) * (1 - (count / capacity))) : 0;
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
	var pondAdults = $author$project$Domain$World$crayfishTotals(world).gX;
	var freeAdults = function (p) {
		return $author$project$Domain$Crayfish$active(p.g) + $author$project$Domain$Crayfish$burrowed(p.g);
	};
	var fenced = $elm$core$List$concat(world.ao);
	var date = $author$project$Domain$Calendar$next(world.g7);
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	var mated = _Utils_eq(doy, $author$project$Domain$Crayfish$matingSeasonEnd) ? $author$project$Domain$Crayfish$matedShare(pondAdults) : world.dH;
	var temperature = $author$project$Domain$Calendar$waterTemperature(date);
	var act = $author$project$Domain$Crayfish$activity(temperature);
	var _v0 = $author$project$Domain$Water$advance(world.e3);
	var water = _v0.a;
	var waterEvent = _v0.b;
	var dd = $author$project$Domain$Water$drawdown(water);
	var spawnShore = function (t) {
		return (t.dZ !== 2) && (!_Utils_eq(
			A2($author$project$Domain$Pond$footing, dd, t),
			$author$project$Domain$Pond$Exposed));
	};
	var draining = $author$project$Domain$Water$isLowered(water);
	var habitatOf = F2(
		function (t, p) {
			return {
				d4: act,
				ec: world.ec / 2,
				ee: doy,
				ef: draining,
				bV: A2($author$project$Domain$Pond$footing, dd, t),
				eK: p.eK,
				dZ: t.dZ,
				bw: temperature
			};
		});
	var burrowed = A2(
		$author$project$Domain$World$mapWater,
		F2(
			function (t, p) {
				return _Utils_update(
					p,
					{
						g: A2(
							$author$project$Domain$Crayfish$burrow,
							A2(habitatOf, t, p),
							p.g)
					});
			}),
		world.n);
	var sunk = _Utils_eq(water, $author$project$Domain$Water$Full) ? world.iv : $author$project$Domain$WaterDict$empty;
	var moved = A5($author$project$Domain$World$move, act, dd, fenced, sunk, burrowed);
	var _v1 = A4($author$project$Domain$World$runTraps, act, dd, sunk, moved);
	var trapped = _v1.a;
	var landed = _v1.b;
	var trapCatch = $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (_v14) {
				var n = _v14.c;
				return n;
			},
			landed));
	var w0 = _Utils_update(
		world,
		{
			dg: A3(
				$elm$core$List$foldl,
				function (_v12) {
					var kind = _v12.b;
					var n = _v12.c;
					return A2(
						$author$project$Domain$World$tally,
						$author$project$Domain$Management$SetTrap(kind),
						n);
				},
				world.dg,
				landed),
			g7: date,
			el: A2(
				$elm$core$List$sortBy,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $author$project$Domain$Pond$bearing),
				A2(
					$elm$core$List$map,
					function (_v13) {
						var c = _v13.a;
						var n = _v13.c;
						return _Utils_Tuple2(c, n);
					},
					landed)),
			n: trapped,
			e3: water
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
							aN: $author$project$Domain$Water$consolidate(w0.aN),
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
				var survived = A2($author$project$Domain$Crayfish$demography, h, p.g);
				var stranded = (draining && _Utils_eq(h.bV, $author$project$Domain$Pond$Exposed)) ? A2(
					$elm$core$Basics$max,
					0,
					$author$project$Domain$Crayfish$total(p.g) - $author$project$Domain$Crayfish$total(survived)) : 0;
				var _v11 = A3(
					$author$project$Domain$Crayfish$brood,
					h,
					{hs: gathering, hN: mated},
					survived);
				var crayfish = _v11.a;
				var released = _v11.b;
				return _Utils_Tuple2(
					{
						g: crayfish,
						eK: A8(
							$author$project$Domain$World$growPlant,
							temperature,
							act,
							A2($elm$core$List$member, c, fenced),
							afterEvent.ec,
							world.aN,
							t,
							h.bV,
							p)
					},
					_Utils_Tuple2(released, stranded));
			}),
		afterEvent.n);
	var _v8 = A2(
		$elm$random$Random$step,
		A3(
			$author$project$Domain$World$releaseBroods,
			dd,
			A2(
				$author$project$Domain$WaterMap$map,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$second, $elm$core$Tuple$first),
				grownAndReleased),
			A2($author$project$Domain$WaterMap$map, $elm$core$Tuple$first, grownAndReleased)),
		afterEvent.gx);
	var _v9 = _v8.a;
	var spawned = _v9.a;
	var broods = _v9.b;
	var spawnSeed = _v8.b;
	var broodStories = ((pondAdults < 20) && (!$elm$core$List$isEmpty(broods))) ? _List_fromArray(
		[
			$author$project$Domain$Story$BroodReleased(
			{
				cJ: $elm$core$Basics$round(
					$elm$core$List$sum(broods)),
				gb: $elm$core$List$length(broods)
			})
		]) : _List_Nil;
	var strandedToday = A2(
		$author$project$Domain$WaterMap$sum,
		A2($elm$core$Basics$composeR, $elm$core$Tuple$second, $elm$core$Tuple$second),
		grownAndReleased);
	var w3 = A2(
		$author$project$Domain$World$murkiness,
		act,
		_Utils_update(
			afterEvent,
			{b1: afterEvent.b1 + strandedToday, dH: mated, n: spawned, gx: spawnSeed, gG: afterEvent.gG + strandedToday}));
	var _v10 = A3(
		$author$project$Domain$Natives$step,
		{
			d4: act,
			ec: w3.ec,
			dk: $author$project$Domain$World$crayfishDensity(w3),
			ee: doy,
			gj: $author$project$Domain$World$plantCover(w3),
			gR: !draining
		},
		w3.hS,
		w3.gx);
	var grown = _v10.a;
	var arrived = _v10.b;
	var seed = _v10.c;
	var totals = $author$project$Domain$World$crayfishTotals(w3);
	var patches = (totals.it < 0.5) ? A2(
		$author$project$Domain$WaterMap$map,
		function (p) {
			return _Utils_update(
				p,
				{g: $author$project$Domain$Crayfish$empty});
		},
		w3.n) : w3.n;
	return _Utils_Tuple2(
		_Utils_update(
			w3,
			{
				hS: A2(
					$author$project$Domain$World$shelter,
					doy,
					_Utils_update(
						w3,
						{hS: grown})),
				n: patches,
				gx: seed,
				aX: {
					cy: w3.aX.cy + trapCatch,
					cn: w3.aX.cn + $author$project$Domain$WaterDict$size(sunk)
				}
			}),
		_Utils_ap(
			eventStories,
			_Utils_ap(
				broodStories,
				A2($elm$core$List$map, $author$project$Domain$Story$NativeReturned, arrived))));
};
var $author$project$Domain$World$init = function (seedValue) {
	var blank = {
		cw: _List_Nil,
		ec: 0,
		dg: $author$project$Domain$World$noCatch,
		aN: $author$project$Domain$Water$initialClarity,
		bJ: $elm$core$Maybe$Nothing,
		ac: $author$project$Domain$Management$initialCrew,
		g7: $author$project$Domain$Calendar$start,
		cB: _List_Nil,
		a4: $author$project$Domain$Disturbance$none,
		ao: _List_Nil,
		cI: _List_Nil,
		hD: 1,
		cK: _List_Nil,
		b1: 0,
		cL: _List_Nil,
		el: _List_Nil,
		bp: _List_Nil,
		dH: $author$project$Domain$Crayfish$matedShare(1000),
		hS: $author$project$Domain$Natives$initial,
		n: $author$project$Domain$WaterMap$initialize(
			function (c) {
				return {
					g: $author$project$Domain$Crayfish$fromList(
						_List_fromArray(
							[
								_Utils_Tuple2(
								$author$project$Domain$Crayfish$Young(0),
								4),
								_Utils_Tuple2(
								A2($author$project$Domain$Crayfish$Adult, 1, 0),
								6)
							])),
					eK: 0.05 * $author$project$Domain$Pond$plantCeiling(
						$author$project$Domain$Pond$waterTile(c))
				};
			}),
		bt: $elm$core$Maybe$Nothing,
		cc: _List_Nil,
		X: {dg: $author$project$Domain$World$noCatch, a3: 0, cQ: $author$project$Domain$World$emptyMark, hS: $author$project$Domain$Natives$initial, gj: 0},
		gx: $elm$random$Random$initialSeed(seedValue),
		d$: 0,
		gG: 0,
		bd: 0,
		aF: _List_Nil,
		aX: {cy: 0, cn: 0},
		iv: $author$project$Domain$WaterDict$empty,
		e3: $author$project$Domain$Water$Full
	};
	var spunUp = A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, w) {
				return $author$project$Domain$World$stepEcology(w).a;
			}),
		blank,
		A2($elm$core$List$range, 1, 365 * 3));
	var adults = $author$project$Domain$World$crayfishTotals(spunUp).gX;
	return $author$project$Domain$World$recordSnapshot(
		function (w) {
			return _Utils_update(
				w,
				{
					X: $author$project$Domain$World$seasonStartOf(w)
				});
		}(
			_Utils_update(
				spunUp,
				{
					ec: 0,
					g7: $author$project$Domain$Calendar$start,
					hD: adults,
					hS: $author$project$Domain$Natives$initial,
					d$: $author$project$Domain$World$plantCover(spunUp),
					aF: _List_fromArray(
						[$author$project$Domain$Story$Welcome])
				})));
};
var $author$project$Domain$Calendar$Autumn = 2;
var $author$project$Main$GotLooks = function (a) {
	return {$: 1, a: a};
};
var $author$project$Main$SeasonLooks = F4(
	function (spring, summer, autumn, winter) {
		return {fd: autumn, gE: spring, gI: summer, gT: winter};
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
var $author$project$View$Scene$Ground$centerOf = function (t) {
	return _Utils_Tuple2(t.cq - 11.5, 7.5 - t.cr);
};
var $author$project$View$Scene$Ground$colors = function (season) {
	switch (season) {
		case 0:
			return {bR: '#ffe45c', bS: '#ffffff', bT: 700, bY: '#8cc25a', bn: '#5f9f45', bo: '#b4dc72', br: '#8fb7bd', ca: '#d8bd86', cd: '#a9d66a', ce: '#7fae4f', cg: '#d3b582'};
		case 1:
			return {bR: '#ffffff', bS: '#c3b4ff', bT: 260, bY: '#6fae48', bn: '#46873a', bo: '#93cb58', br: '#4f8f3f', ca: '#cfb27a', cd: '#8fd057', ce: '#5f9a43', cg: '#c9aa76'};
		case 2:
			return {bR: '#e2622e', bS: '#f0b13c', bT: 900, bY: '#b3a852', bn: '#8b8a3e', bo: '#d6c468', br: '#c99b36', ca: '#cda871', cd: '#f4d060', ce: '#a39a4a', cg: '#c7a572'};
		default:
			return {bR: '#f6f8f8', bS: '#ffffff', bT: 900, bY: '#dcdccb', bn: '#b5ae8a', bo: '#fbfcfa', br: '#8f7a58', ca: '#ddd6c4', cd: '#c9b27c', ce: '#cbc8b4', cg: '#bda883'};
	}
};
var $elm$core$String$concat = function (strings) {
	return A2($elm$core$String$join, '', strings);
};
var $elm$core$String$fromFloat = _String_fromNumber;
var $author$project$View$Scene$Palette$hash = function (n) {
	var x = $elm$core$Basics$sin((n * 12.9898) + 78.233) * 43758.5453;
	return x - $elm$core$Basics$floor(x);
};
var $author$project$View$Scene$Ground$riceRow = function (k) {
	return ((-9) - (0.45 * k)) - ((k > 9) ? 0.9 : 0);
};
var $author$project$View$Scene$Ground$image = function (season) {
	var spot = F2(
		function (salt, k) {
			return _Utils_Tuple2(
				$author$project$View$Scene$Ground$extent.iC + (($author$project$View$Scene$Ground$extent.he - $author$project$View$Scene$Ground$extent.iC) * $author$project$View$Scene$Palette$hash(salt + (k * 2))),
				$author$project$View$Scene$Ground$extent.ih + (($author$project$View$Scene$Ground$extent.hW - $author$project$View$Scene$Ground$extent.ih) * $author$project$View$Scene$Palette$hash((salt + (k * 2)) + 1)));
		});
	var ofWater = function (fn) {
		return A2(
			$elm$core$List$map,
			A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, fn),
			$author$project$Domain$Pond$waterCells);
	};
	var n = function (v) {
		return $elm$core$String$fromFloat(
			$elm$core$Basics$round(v * 100) / 100);
	};
	var rect = F3(
		function (color, _v4, _v5) {
			var x0 = _v4.a;
			var y0 = _v4.b;
			var x1 = _v5.a;
			var y1 = _v5.b;
			return '<rect x=\'' + (n(x0 - $author$project$View$Scene$Ground$extent.iC) + ('\' y=\'' + (n($author$project$View$Scene$Ground$extent.hW - y1) + ('\' width=\'' + (n(x1 - x0) + ('\' height=\'' + (n(y1 - y0) + ('\' fill=\'' + (color + '\'/>')))))))));
		});
	var c = $author$project$View$Scene$Ground$colors(season);
	var tufts = A2(
		$elm$core$List$map,
		function (k) {
			var _v3 = A2(spot, 5000, k);
			var x = _v3.a;
			var y = _v3.b;
			return '<path d=\'M' + (n(x - $author$project$View$Scene$Ground$extent.iC) + (' ' + (n($author$project$View$Scene$Ground$extent.hW - y) + ('l-.07 -.17m.07 .17l.01 -.22m-.01 .22l.08 -.16\' stroke=\'' + (((!A2($elm$core$Basics$modBy, 3, k)) ? c.bn : c.bo) + '\'/>')))));
		},
		A2($elm$core$List$range, 1, 4200));
	var blob = F4(
		function (color, opacity, _v2, r) {
			var x = _v2.a;
			var y = _v2.b;
			return '<ellipse cx=\'' + (n(x - $author$project$View$Scene$Ground$extent.iC) + ('\' cy=\'' + (n($author$project$View$Scene$Ground$extent.hW - y) + ('\' rx=\'' + (n(r) + ('\' ry=\'' + (n(r * 0.8) + ('\' fill=\'' + (color + ('\' opacity=\'' + (n(opacity) + '\'/>')))))))))));
		});
	var flowers = A2(
		$elm$core$List$map,
		function (k) {
			return A4(
				blob,
				(!A2($elm$core$Basics$modBy, 3, k)) ? c.bS : c.bR,
				0.95,
				A2(spot, 20000, k),
				0.065);
		},
		A2($elm$core$List$range, 1, c.bT));
	var paddies = A2(
		$elm$core$List$cons,
		A3(
			rect,
			c.ce,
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
						c.br,
						_Utils_Tuple2(x0, -13.4),
						_Utils_Tuple2(x0 + 6.4, -8.7)),
					A2(
						$elm$core$List$cons,
						A3(
							rect,
							c.br,
							_Utils_Tuple2(x0, -19),
							_Utils_Tuple2(x0 + 6.4, -13.9)),
						A2(
							$elm$core$List$map,
							function (i) {
								return A4(
									blob,
									c.cd,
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
				(!A2($elm$core$Basics$modBy, 2, k)) ? c.bo : c.bn,
				0.35,
				A2(spot, 100, k),
				0.6 + (1.6 * $author$project$View$Scene$Palette$hash(k * 17)));
		},
		A2($elm$core$List$range, 1, 560));
	var pebbles = A2(
		$elm$core$List$concatMap,
		function (t) {
			var _v1 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v1.a;
			var y = _v1.b;
			return A2(
				$elm$core$List$map,
				function (k) {
					return A4(
						blob,
						(!A2($elm$core$Basics$modBy, 2, k)) ? '#b9ab8c' : '#7d6c52',
						0.8,
						_Utils_Tuple2(
							(x - 0.8) + (1.6 * $author$project$View$Scene$Palette$hash((t.gx * 31) + k)),
							(y - 0.8) + (1.6 * $author$project$View$Scene$Palette$hash((t.gx * 37) + k))),
						0.03 + (0.06 * $author$project$View$Scene$Palette$hash((t.gx * 41) + k)));
				},
				A2($elm$core$List$range, 1, 9));
		},
		A2(
			$elm$core$List$filter,
			function (t) {
				return t.dZ !== 2;
			},
			A2($elm$core$List$map, $author$project$Domain$Pond$waterTile, $author$project$Domain$Pond$waterCells)));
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
	var _v0 = _Utils_Tuple2(2048, 1024);
	var imageWidth = _v0.a;
	var imageHeight = _v0.b;
	var sy = imageHeight / ($author$project$View$Scene$Ground$extent.hW - $author$project$View$Scene$Ground$extent.ih);
	var sx = imageWidth / ($author$project$View$Scene$Ground$extent.he - $author$project$View$Scene$Ground$extent.iC);
	return $elm$core$String$concat(
		_Utils_ap(
			_List_fromArray(
				[
					'<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'' + (n(imageWidth) + ('\' height=\'' + (n(imageHeight) + '\'>'))),
					'<filter id=\'soft\' x=\'-20%\' y=\'-20%\' width=\'140%\' height=\'140%\'><feGaussianBlur stdDeviation=\'.45\'/></filter>',
					'<filter id=\'grain\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'.035 .05\' numOctaves=\'4\' seed=\'3\'/><feColorMatrix values=\'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.33\'/></filter>',
					'<rect width=\'100%\' height=\'100%\' fill=\'' + (c.bY + '\'/>'),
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
											c.ca,
											_Utils_Tuple2(-34, -6.85),
											_Utils_Tuple2(34, -6.25)),
											'</g>'
										]),
									_Utils_ap(
										paddies,
										_Utils_ap(
											_List_fromArray(
												['<g filter=\'url(#soft)\'>']),
											_Utils_ap(
												A3(shore, c.cg, 0.55, 1.15),
												_Utils_ap(
													A3(shore, '#6f5638', 1, 0.7),
													_Utils_ap(
														ofWater(
															function (t) {
																return A4(
																	blob,
																	'#3f3022',
																	0.75 * A3($elm$core$Basics$clamp, 0, 1, t.cu / 1.1),
																	$author$project$View$Scene$Ground$centerOf(t),
																	0.9);
															}),
														_Utils_ap(
															_List_fromArray(
																['</g>']),
															_Utils_ap(
																pebbles,
																_List_fromArray(
																	['</g><rect width=\'100%\' height=\'100%\' filter=\'url(#grain)\' opacity=\'.38\'/></svg>']))))))))))))))));
};
var $author$project$View$Scene$Palette$Look = F2(
	function (props, ground) {
		return {ht: ground, ia: props};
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
		var magnify = _v0.hM;
		var minify = _v0.f7;
		var horizontalWrap = _v0.hA;
		var verticalWrap = _v0.iA;
		var flipY = _v0.ho;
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
					{y: data, dL: options, gO: url});
			},
			A2($elm_explorations$webgl$WebGL$Texture$loadWith, options, url));
	});
var $author$project$View$Scene$Palette$Bark = 4;
var $author$project$View$Scene$Palette$Beetle = 30;
var $author$project$View$Scene$Palette$Black = 20;
var $author$project$View$Scene$Palette$Blade = 5;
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
var $author$project$View$Scene$Palette$RoadsideFlower = 39;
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
		var options = {ho: true, hA: $elm_explorations$webgl$WebGL$Texture$clampToEdge, hM: $elm_explorations$webgl$WebGL$Texture$linear, f7: $elm_explorations$webgl$WebGL$Texture$linearMipmapLinear, iA: $elm_explorations$webgl$WebGL$Texture$clampToEdge};
		return A3(
			$elm$core$Task$map2,
			$author$project$View$Scene$Palette$Look,
			A2(
				$ianmackenzie$elm_3d_scene$Scene3d$Material$loadWith,
				_Utils_update(
					options,
					{f7: $elm_explorations$webgl$WebGL$Texture$linear}),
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
var $author$project$Main$loadLooks = function () {
	var look = function (season) {
		return A2(
			$author$project$View$Scene$Palette$load,
			$author$project$View$Scene$Ground$image(season),
			season);
	};
	return A2(
		$elm$core$Task$attempt,
		$author$project$Main$GotLooks,
		A5(
			$elm$core$Task$map4,
			$author$project$Main$SeasonLooks,
			look(0),
			look(1),
			look(2),
			look(3)));
}();
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Main$init = function (flags) {
	var _v0 = $author$project$Main$arrange(flags);
	var layout = _v0.a;
	var stage = _v0.b;
	return _Utils_Tuple2(
		{
			bi: 0,
			k: $elm$core$Maybe$Nothing,
			ad: _List_Nil,
			bl: flags,
			aq: $elm$core$Maybe$Nothing,
			cM: layout,
			b3: _List_Nil,
			bq: flags.d3 ? $author$project$Main$Preparing : $author$project$Main$Unavailable,
			a8: $author$project$Main$NoPanel,
			al: $elm$core$Maybe$Nothing,
			cU: $elm$core$Maybe$Nothing,
			aA: _List_Nil,
			cX: 0,
			bc: 0,
			bv: 0,
			cj: stage,
			K: $elm$core$Maybe$Nothing,
			f: $author$project$Domain$World$init(flags.gx)
		},
		flags.d3 ? $author$project$Main$loadLooks : $elm$core$Platform$Cmd$none);
};
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $author$project$Main$DropOutside = {$: 7};
var $author$project$Main$Frame = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$Playing = 1;
var $author$project$Main$Resized = F2(
	function (a, b) {
		return {$: 22, a: a, b: b};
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
	var _v0 = model.bq;
	if (_v0.$ === 1) {
		var looks = _v0.a;
		return $elm$core$Maybe$Just(
			function () {
				var _v1 = $author$project$Domain$Calendar$season(model.f.g7);
				switch (_v1) {
					case 0:
						return looks.gE;
					case 1:
						return looks.gI;
					case 2:
						return looks.fd;
					default:
						return looks.gT;
				}
			}());
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Main$lively = function (model) {
	return (model.bc === 1) && ((!_Utils_eq(
		$author$project$Main$currentLook(model),
		$elm$core$Maybe$Nothing)) && (!model.bl.eb));
};
var $elm$core$Platform$Sub$none = $elm$core$Platform$Sub$batch(_List_Nil);
var $elm$browser$Browser$AnimationManager$Delta = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$AnimationManager$State = F3(
	function (subs, request, oldTime) {
		return {eA: oldTime, gt: request, gH: subs};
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
		var request = _v0.gt;
		var oldTime = _v0.eA;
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
		var subs = _v0.gH;
		var oldTime = _v0.eA;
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
		return {gi: pids, gH: subs};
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
		return {fs: event, fE: key};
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
			state.gi,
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
		var key = _v0.fE;
		var event = _v0.fs;
		var toMessage = function (_v2) {
			var subKey = _v2.a;
			var _v3 = _v2.b;
			var node = _v3.a;
			var name = _v3.b;
			var decoder = _v3.c;
			return _Utils_eq(subKey, key) ? A2(_Browser_decodeEvent, decoder, event) : $elm$core$Maybe$Nothing;
		};
		var messages = A2($elm$core$List$filterMap, toMessage, state.gH);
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
var $author$project$Main$PressPause = {$: 20};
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
	return (model.bc === 1) && ((!_Utils_eq(
		$author$project$Main$currentLook(model),
		$elm$core$Maybe$Nothing)) && (_Utils_eq(model.a8, $author$project$Main$NoPanel) && (_Utils_eq(model.k, $elm$core$Maybe$Nothing) && ($elm$core$List$isEmpty(model.ad) && _Utils_eq(model.f.bt, $elm$core$Maybe$Nothing)))));
};
var $author$project$Main$subscriptions = function (model) {
	return $elm$core$Platform$Sub$batch(
		_List_fromArray(
			[
				($author$project$Main$running(model) || ($author$project$Main$lively(model) || ((!$elm$core$List$isEmpty(model.aA)) || (!_Utils_eq(model.K, $elm$core$Maybe$Nothing))))) ? $elm$browser$Browser$Events$onAnimationFrameDelta($author$project$Main$Frame) : $elm$core$Platform$Sub$none,
				$elm$browser$Browser$Events$onResize($author$project$Main$Resized),
				(model.bc === 1) ? $elm$browser$Browser$Events$onKeyDown($author$project$Main$pauseKey) : $elm$core$Platform$Sub$none,
				function () {
				var _v0 = model.k;
				if (_v0.$ === 1) {
					return $elm$core$Platform$Sub$none;
				} else {
					if (_v0.a.$ === 2) {
						var _v1 = _v0.a;
						return $elm$core$Platform$Sub$none;
					} else {
						return $elm$browser$Browser$Events$onMouseUp(
							$elm$json$Json$Decode$succeed($author$project$Main$DropOutside));
					}
				}
			}()
			]));
};
var $author$project$Domain$Command$Buy = function (a) {
	return {$: 2, a: a};
};
var $author$project$View$PondScene$CarryFence = function (a) {
	return {$: 1, a: a};
};
var $author$project$View$PondScene$CarryNew = {$: 2};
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
		return {$: 4, a: a, b: b};
	});
var $author$project$Domain$Command$MoveTrap = F2(
	function (a, b) {
		return {$: 5, a: a, b: b};
	});
var $author$project$Domain$Management$NotShallow = {$: 12};
var $author$project$Domain$Management$NotSubmerged = {$: 6};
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
		return {g7: date, a3: day, aE: story};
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
		case 23:
			return true;
		case 21:
			return true;
		case 22:
			return true;
		default:
			return false;
	}
};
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
var $author$project$Main$receive = F2(
	function (stories, model) {
		var date = $author$project$Domain$Calendar$format(model.f.g7);
		return _Utils_update(
			model,
			{
				ad: _Utils_ap(
					model.ad,
					A2($elm$core$List$filter, $author$project$Domain$Story$stopsTime, stories)),
				b3: A2(
					$elm$core$List$take,
					40,
					_Utils_ap(
						A2(
							$elm$core$List$map,
							A2(
								$author$project$Main$LogEntry,
								$author$project$Domain$Calendar$daysElapsed(model.f.g7),
								date),
							$elm$core$List$reverse(stories)),
						model.b3))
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
				function (_v1, v) {
					return f(v);
				}),
			d);
	});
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
				function (_v1, v) {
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
var $author$project$Domain$Management$Hands = 0;
var $author$project$Domain$Skill$RemovalClub = 12;
var $author$project$Domain$Management$Catch = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Management$OutOfReach = {$: 7};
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
			if (!cl.b) {
				var _v1 = cl.b;
				return 0.1;
			} else {
				var _v2 = cl.b;
				return 0.8;
			}
		default:
			return 0.8;
	}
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
			f,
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
var $author$project$Domain$World$drawdownNow = function (w) {
	return $author$project$Domain$Water$drawdown(w.e3);
};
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
var $author$project$Domain$World$knows = F2(
	function (s, w) {
		return A2($elm$core$List$member, s, w.bp);
	});
var $author$project$Domain$World$handiness = F2(
	function (tool, w) {
		return (tool === 2) ? 1 : (A2($author$project$Domain$World$knows, 1, w) ? 3 : (A2($author$project$Domain$World$knows, 0, w) ? 1.5 : 1));
	});
var $author$project$Domain$Crayfish$scale = function (k) {
	return $author$project$Domain$Crayfish$map(
		F2(
			function (_v0, v) {
				return k * v;
			}));
};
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
				{fa: x, hI: x});
		};
		var _v0 = _Utils_Tuple2(tool, foot);
		if (_v0.b.$ === 1) {
			switch (_v0.a) {
				case 0:
					var _v1 = _v0.a;
					var _v2 = _v0.b;
					return $elm$core$Maybe$Just(
						{fa: 0.6, hI: 0.4});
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
						{fa: 0.35, hI: 0.2}) : $elm$core$Maybe$Nothing;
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
	return $author$project$Domain$Calendar$waterTemperature(w.g7);
};
var $author$project$Domain$World$catchAround = F3(
	function (tool, center, w) {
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
				var k = ((1 - (0.5 * p.eK)) * (0.5 + (0.5 * act))) * insight;
				var c = p.g;
				var found = function () {
					if (tool === 2) {
						return A2(
							$author$project$Domain$Crayfish$map,
							F2(
								function (cl, v) {
									return (v * $author$project$Domain$Crayfish$digRate(cl)) * eff.fa;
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
					A2($author$project$Domain$Disturbance$catchability, wc, w.a4),
					found);
				return _Utils_Tuple2(
					A3(
						$author$project$Domain$WaterMap$set,
						wc,
						_Utils_update(
							p,
							{
								g: A2($author$project$Domain$Crayfish$sub, c, caught)
							}),
						ps),
					total + $author$project$Domain$Crayfish$total(caught));
			});
		if ($elm$core$List$isEmpty(reachable)) {
			return $elm$core$Result$Err($author$project$Domain$Management$OutOfReach);
		} else {
			var _v0 = A3(
				$elm$core$List$foldl,
				takeFrom,
				_Utils_Tuple2(w.n, 0),
				reachable);
			var patches = _v0.a;
			var got = _v0.b;
			return $elm$core$Result$Ok(
				_Utils_update(
					w,
					{
						dg: A3(
							$author$project$Domain$World$tally,
							$author$project$Domain$Management$Catch(tool),
							got,
							w.dg),
						a4: A2(
							$author$project$Domain$Disturbance$disturb,
							A2($elm$core$List$map, $elm$core$Tuple$first, reachable),
							w.a4),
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
	if (A2($author$project$Domain$World$knows, 12, w) && _Utils_eq(w.e3, $author$project$Domain$Water$Full)) {
		var spots = A2(
			$elm$core$List$filter,
			function (c) {
				return $author$project$Domain$Pond$waterTile(c).cu < 0.4;
			},
			$author$project$Domain$Pond$waterCells);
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
						($author$project$Domain$Calendar$daysElapsed(w.g7) * 11) + (k * 17)),
					spots));
		};
		return A3(
			$elm$core$List$foldl,
			F2(
				function (c, acc) {
					return A2(
						$elm$core$Result$withDefault,
						acc,
						A3($author$project$Domain$World$catchAround, 0, c, acc));
				}),
			w,
			A2(
				$elm$core$List$filterMap,
				at,
				A2($elm$core$List$range, 1, (w.ac.e2 / 2) | 0)));
	} else {
		return w;
	}
};
var $author$project$Domain$Shop$perCatch = 1;
var $author$project$Domain$World$totalCaught = function (w) {
	var c = w.dg;
	return ((((c.bZ + c.b7) + c.bQ) + c.iv) + c.b0) + c.bK;
};
var $author$project$Domain$World$removed = function (w) {
	return $author$project$Domain$World$totalCaught(w) + w.gG;
};
var $author$project$Domain$World$earn = F2(
	function (before, w) {
		return _Utils_update(
			w,
			{
				bd: w.bd + ($author$project$Domain$Shop$perCatch * A2(
					$elm$core$Basics$max,
					0,
					$author$project$Domain$World$removed(w) - $author$project$Domain$World$removed(before)))
			});
	});
var $elm$core$Tuple$mapFirst = F2(
	function (func, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		return _Utils_Tuple2(
			func(x),
			y);
	});
var $author$project$Domain$Story$BroodingInBurrows = {$: 4};
var $author$project$Domain$Story$Compensation = {$: 7};
var $author$project$Domain$Story$DragonflyBoom = {$: 17};
var $author$project$Domain$Story$EcosystemRecovered = {$: 22};
var $author$project$Domain$Progress$Eradicated = 3;
var $author$project$Domain$Story$EradicationAchieved = {$: 21};
var $author$project$Domain$Story$EveryTime = 1;
var $author$project$Domain$Story$FirstPoint = {$: 1};
var $author$project$Domain$Story$JuvenileRelease = {$: 5};
var $author$project$Domain$Progress$LowDensity = 2;
var $author$project$Domain$Story$LowDensityReached = {$: 8};
var $author$project$Domain$Story$MurkyWater = {$: 15};
var $author$project$Domain$Story$NativeLost = function (a) {
	return {$: 19, a: a};
};
var $author$project$Domain$Story$PlantsReturning = {$: 14};
var $author$project$Domain$Story$SpringAwakening = {$: 3};
var $author$project$Domain$Story$WaterClearing = {$: 16};
var $author$project$Domain$Story$WinterDormancy = {$: 2};
var $author$project$Domain$Management$maxVolunteers = 24;
var $author$project$Domain$World$applyStory = F2(
	function (s, w) {
		switch (s.$) {
			case 20:
				var n = s.a;
				var crew = w.ac;
				return _Utils_update(
					w,
					{
						ac: _Utils_update(
							crew,
							{
								e2: A2($elm$core$Basics$min, $author$project$Domain$Management$maxVolunteers, crew.e2 + n)
							})
					});
			case 23:
				var r = s.a;
				return _Utils_update(
					w,
					{
						cc: A2($elm$core$List$cons, r, w.cc),
						X: $author$project$Domain$World$seasonStartOf(w)
					});
			default:
				return w;
		}
	});
var $author$project$Domain$Crayfish$releaseWindows = _List_fromArray(
	[
		{bX: 260, cm: 340},
		{bX: 60, cm: 150}
	]);
var $author$project$Domain$Crayfish$isBreedingRelease = function (doy) {
	return A2(
		$elm$core$List$any,
		function (w) {
			return (_Utils_cmp(doy, w.bX) > -1) && (_Utils_cmp(doy, w.cm) < 1);
		},
		$author$project$Domain$Crayfish$releaseWindows);
};
var $author$project$Domain$Progress$Declining = 1;
var $author$project$Domain$Progress$HighDensity = 0;
var $author$project$Domain$Progress$phase = function (_v0) {
	var initialAdults = _v0.hD;
	var adults = _v0.gX;
	var total = _v0.it;
	var ratio = adults / A2($elm$core$Basics$max, 1, initialAdults);
	return (total <= 0) ? 3 : ((ratio < 0.1) ? 2 : ((ratio < 0.5) ? 1 : 0));
};
var $author$project$Domain$World$currentPhase = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return $author$project$Domain$Progress$phase(
		{gX: t.gX, hD: w.hD, it: t.it});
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
var $author$project$Domain$Progress$recoveryGoals = function (_v0) {
	var plantCover = _v0.gj;
	var natives = _v0.hS;
	var nativeGoal = function (n) {
		return {
			dn: A2($author$project$Domain$Natives$get, n, natives),
			ek: $author$project$Domain$Natives$label(n),
			d0: $author$project$Domain$Natives$target(n),
			e_: '匹'
		};
	};
	return _List_fromArray(
		[
			{dn: plantCover * 100, ek: '水草の被度', d0: 35, e_: '%'},
			nativeGoal(0),
			nativeGoal(5),
			nativeGoal(3),
			nativeGoal(4)
		]);
};
var $author$project$Domain$World$goals = function (w) {
	return $author$project$Domain$Progress$recoveryGoals(
		{
			hS: w.hS,
			gj: $author$project$Domain$World$plantCover(w)
		});
};
var $elm$core$List$all = F2(
	function (isOkay, list) {
		return !A2(
			$elm$core$List$any,
			A2($elm$core$Basics$composeL, $elm$core$Basics$not, isOkay),
			list);
	});
var $author$project$Domain$Progress$recovered = $elm$core$List$all(
	function (g) {
		return _Utils_cmp(g.dn, g.d0) > -1;
	});
var $author$project$Domain$World$observe = function (w) {
	return {
		dg: $author$project$Domain$World$totalCaught(w),
		hS: w.hS,
		cT: $author$project$Domain$World$currentPhase(w),
		gj: $author$project$Domain$World$plantCover(w),
		eM: $author$project$Domain$Progress$recovered(
			$author$project$Domain$World$goals(w))
	};
};
var $author$project$Domain$Skill$caughtFor = function (n) {
	return (15 * n) + ((4 * n) * (n - 1));
};
var $author$project$Domain$Skill$pointsFrom = function (caught) {
	var count = function (n) {
		count:
		while (true) {
			if (_Utils_cmp(
				caught,
				$author$project$Domain$Skill$caughtFor(n + 1)) > -1) {
				var $temp$n = n + 1;
				n = $temp$n;
				continue count;
			} else {
				return n;
			}
		}
	};
	return count(0);
};
var $author$project$Domain$World$pointsEarned = function (w) {
	return $author$project$Domain$Skill$pointsFrom(
		$author$project$Domain$World$totalCaught(w));
};
var $author$project$Domain$Story$Once = 0;
var $author$project$Domain$Story$recurrence = function (story) {
	switch (story.$) {
		case 19:
			return 1;
		case 18:
			return 1;
		case 20:
			return 1;
		case 10:
			return 1;
		case 6:
			return 1;
		case 11:
			return 1;
		case 23:
			return 1;
		default:
			return 0;
	}
};
var $author$project$Domain$Story$SeasonEnded = function (a) {
	return {$: 23, a: a};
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
				return ((s.cY === 1) || (s.cY === 2)) && (s.fg >= 10);
			case 1:
				return (s.cY === 2) && (s.gj < 0.06);
			case 2:
				return ((!s.cY) || (s.cY === 1)) && ((s.gj < 0.1) && ((s.gk < 0.01) && (s.a1 >= 0.4)));
			case 3:
				return (_Utils_cmp(s.dg, 0.7 * s.g9) > -1) && ((s.fb >= 0.9) && (s.a1 >= 0.5));
			case 4:
				return (s.a1 >= 0.2) && (_Utils_cmp(s.fm, 0.85 * s.gy) > -1);
			case 5:
				return (s.a1 < 0.8) && ((s.a1 > 0.05) && (s.fF <= 0.25));
			case 6:
				return (s.e4 > 0) && ((s.e4 < 4) && ((s.gS >= 0.3) && (s.gj < 0.1)));
			default:
				return (s.a1 > 0) && (s.a1 <= 0.25);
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
var $author$project$Domain$World$reportFor = F2(
	function (day, w) {
		var diff = function (f) {
			return $elm$core$Basics$round(
				f(w.dg) - f(w.X.dg));
		};
		return {
			g0: A2(
				$elm$core$List$filter,
				function (_v0) {
					var n = _v0.b;
					return n > 0;
				},
				_List_fromArray(
					[
						_Utils_Tuple2(
						'手づかみ',
						diff(
							function ($) {
								return $.bZ;
							})),
						_Utils_Tuple2(
						'たも網',
						diff(
							function ($) {
								return $.b7;
							})),
						_Utils_Tuple2(
						'釣り大会',
						diff(
							function ($) {
								return $.bQ;
							})),
						_Utils_Tuple2(
						'罠',
						diff(
							function ($) {
								return $.iv;
							})),
						_Utils_Tuple2(
						'巣穴掘り',
						diff(
							function ($) {
								return $.bK;
							})),
						_Utils_Tuple2(
						'池干し',
						diff(
							function ($) {
								return $.b0;
							}))
					])),
			dg: $elm$core$Basics$round(
				$author$project$Domain$World$totalCaught(w) - $author$project$Domain$World$totalCaught(
					_Utils_update(
						w,
						{dg: w.X.dg}))),
			g9: $author$project$Domain$Calendar$daysElapsed(w.g7) - w.X.a3,
			aQ: $author$project$Domain$World$markNow(w),
			cY: $author$project$Domain$Calendar$season(day),
			gF: w.X.cQ,
			iw: _List_Nil,
			e7: $author$project$Domain$Calendar$gameYear(day),
			gW: $elm$core$Maybe$Nothing
		};
	});
var $author$project$Domain$Crayfish$brooding = function (c) {
	return A2(
		$author$project$Domain$Crayfish$get,
		$author$project$Domain$Crayfish$Brooding(0),
		c) + A2(
		$author$project$Domain$Crayfish$get,
		$author$project$Domain$Crayfish$Brooding(1),
		c);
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
var $author$project$Domain$World$patchAt = F2(
	function (c, w) {
		return A2($author$project$Domain$WaterMap$get, c, w.n);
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
						A2($author$project$Domain$World$patchAt, c, w).g) + (0.3 * $author$project$Domain$Crayfish$juveniles(
						A2($author$project$Domain$World$patchAt, c, w).g));
				};
				var cells = A2(
					$elm$core$List$filter,
					function (c) {
						return (_Utils_cmp(
							$author$project$Domain$Pond$waterTile(c).cu,
							from) > -1) && (_Utils_cmp(
							$author$project$Domain$Pond$waterTile(c).cu,
							to) < 0);
					},
					$author$project$Domain$Pond$waterCells);
				return A2(
					ratio,
					$elm$core$List$sum(
						A2($elm$core$List$map, count, cells)),
					$elm$core$List$length(cells));
			});
		var census = $author$project$Domain$World$crayfishCensus(w);
		var adults = $author$project$Domain$Crayfish$adultsTotal(census);
		return {
			a1: A2(ratio, adults, w.hD),
			fb: A2(ratio, adults, w.X.cQ.gX),
			fg: A2(
				$elm$core$Maybe$withDefault,
				0,
				$elm$core$List$maximum(
					A2(
						$elm$core$List$map,
						A2(
							$elm$core$Basics$composeR,
							function ($) {
								return $.g;
							},
							$author$project$Domain$Crayfish$brooding),
						A2(
							$elm$core$List$filter,
							function (h) {
								return _Utils_cmp(h.a3, w.X.a3) > -1;
							},
							w.cI)))),
			dg: caught,
			g9: days,
			fm: A2(crowd, 0.4, 1),
			fF: A2(
				ratio,
				A2($author$project$Domain$Crayfish$adultsOf, 1, census),
				adults),
			gj: $author$project$Domain$World$plantCover(w),
			gk: $author$project$Domain$World$plantCover(w) - w.X.gj,
			cY: season,
			gy: A2(crowd, 0, 0.4),
			e4: A2($author$project$Domain$Natives$get, 4, w.hS),
			gS: A2($author$project$Domain$Natives$get, 4, w.X.hS) - A2($author$project$Domain$Natives$get, 4, w.hS)
		};
	});
var $author$project$Domain$World$seasonReport = function (w) {
	if ($author$project$Domain$Calendar$isSeasonStart(w.g7)) {
		var report = A2(
			$author$project$Domain$World$reportFor,
			$author$project$Domain$Calendar$yesterday(w.g7),
			w);
		return _List_fromArray(
			[
				$author$project$Domain$Story$SeasonEnded(
				_Utils_update(
					report,
					{
						iw: A2(
							$author$project$Domain$Trouble$choose,
							A2(
								$elm$core$List$concatMap,
								function ($) {
									return $.iw;
								},
								A2($elm$core$List$take, 3, w.cc)),
							A4(
								$author$project$Domain$World$signs,
								report.cY,
								report.g9,
								$author$project$Domain$World$totalCaught(w) - $author$project$Domain$World$totalCaught(
									_Utils_update(
										w,
										{dg: w.X.dg})),
								w)),
						gW: A2(
							$elm$core$Maybe$map,
							function (r) {
								return {
									gX: r.aQ.gX,
									dg: _Utils_eq(r.g9, report.g9) ? $elm$core$Maybe$Just(r.dg) : $elm$core$Maybe$Nothing,
									cJ: r.aQ.cJ
								};
							},
							$elm$core$List$head(
								A2($elm$core$List$drop, 3, w.cc)))
					}))
			]);
	} else {
		return _List_Nil;
	}
};
var $author$project$Domain$World$volunteerBonus = function (s) {
	switch (s.$) {
		case 14:
			return _List_fromArray(
				[
					A2($author$project$Domain$Story$VolunteersJoined, 1, '水草が戻った池の様子が評判になりました。')
				]);
		case 16:
			return _List_fromArray(
				[
					A2($author$project$Domain$Story$VolunteersJoined, 1, '澄んだ池の水を見て、散歩の人が声をかけてくれました。')
				]);
		case 17:
			return _List_fromArray(
				[
					A2($author$project$Domain$Story$VolunteersJoined, 1, 'トンボが飛び交う池を見て、近所の人が手伝いに来てくれました。')
				]);
		case 8:
			return _List_fromArray(
				[
					A2($author$project$Domain$Story$VolunteersJoined, 1, '活動の成果がニュースで紹介されました。')
				]);
		default:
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
		var doy = $author$project$Domain$Calendar$dayOfYear(w.g7);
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
					(_Utils_cmp(totals.gX, 0.5 * w.hD) < 0) && ((_Utils_cmp(totals.cJ, 2.5 * totals.gX) > 0) && (!$author$project$Domain$Crayfish$isBreedingRelease(doy))),
					$author$project$Domain$Story$Compensation),
					A2($author$project$Domain$World$when, (after.cT === 2) || (after.cT === 3), $author$project$Domain$Story$LowDensityReached),
					A2($author$project$Domain$World$when, after.gj >= 0.15, $author$project$Domain$Story$PlantsReturning),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$Calendar$daysElapsed(w.g7) >= 20) && ($author$project$Domain$World$transparency(w) < 40),
					$author$project$Domain$Story$MurkyWater),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$World$transparency(w) >= 80) && ((temperature >= 20) && (A2($elm$core$List$member, $author$project$Domain$Story$MurkyWater, w.aF) && _Utils_eq(w.e3, $author$project$Domain$Water$Full))),
					$author$project$Domain$Story$WaterClearing),
					A2(
					$author$project$Domain$World$when,
					A2($author$project$Domain$Natives$get, 5, after.hS) >= 500,
					$author$project$Domain$Story$DragonflyBoom),
					A2($author$project$Domain$World$when, after.cT === 3, $author$project$Domain$Story$EradicationAchieved),
					A2($author$project$Domain$World$when, after.eM, $author$project$Domain$Story$EcosystemRecovered),
					A2(
					$elm$core$List$map,
					$author$project$Domain$Story$NativeLost,
					A2(
						$elm$core$List$filter,
						function (n) {
							return (A2($author$project$Domain$Natives$get, n, before.hS) > 0) && (A2($author$project$Domain$Natives$get, n, after.hS) <= 0);
						},
						$author$project$Domain$Natives$all)),
					$author$project$Domain$World$seasonReport(w)
				]));
		var fresh = A2(
			$elm$core$List$filter,
			function (s) {
				return repeatable(s) || (!A2($elm$core$List$member, s, w.aF));
			},
			_Utils_ap(extra, candidates));
		var bonus = A2($elm$core$List$concatMap, $author$project$Domain$World$volunteerBonus, fresh);
		var stories = _Utils_ap(fresh, bonus);
		return _Utils_Tuple2(
			A3(
				$elm$core$List$foldl,
				$author$project$Domain$World$applyStory,
				_Utils_update(
					w,
					{
						aF: _Utils_ap(
							w.aF,
							A2(
								$elm$core$List$filter,
								A2($elm$core$Basics$composeL, $elm$core$Basics$not, repeatable),
								fresh))
					}),
				stories),
			stories);
	});
var $author$project$Domain$Management$CageTrap = 0;
var $author$project$Domain$Management$ContinuousTrap = 1;
var $author$project$Domain$Skill$TwinTrap = 10;
var $author$project$Domain$Management$conversionSet = 5;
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
			w.iv);
	});
var $author$project$Domain$World$conversionTargets = function (w) {
	return A2(
		$elm$core$List$take,
		($author$project$Domain$Management$conversionSet * (A2($author$project$Domain$World$knows, 10, w) ? 1 : 0)) - A2($author$project$Domain$World$trapsPlaced, 1, w),
		A2(
			$elm$core$List$sortBy,
			function (_v1) {
				var c = _v1.a;
				return -$author$project$Domain$Crayfish$adultsTotal(
					A2($author$project$Domain$World$patchAt, c, w).g);
			},
			A2(
				$elm$core$List$filter,
				function (_v0) {
					var t = _v0.b;
					return !$author$project$Domain$Trap$kind(t);
				},
				$author$project$Domain$WaterDict$toList(w.iv))));
};
var $author$project$Domain$Skill$BetterCages = 9;
var $author$project$Domain$Management$StrongBaitFineMesh = 2;
var $author$project$Domain$World$gear = function (w) {
	return A2($author$project$Domain$World$knows, 9, w) ? 2 : 0;
};
var $author$project$Domain$WaterDict$insert = F3(
	function (c, v, _v0) {
		var d = _v0;
		return A3(
			$elm$core$Dict$insert,
			$author$project$Domain$Pond$ordinal(c),
			v,
			d);
	});
var $author$project$Domain$World$fenceAt = F2(
	function (c, w) {
		return $elm$core$List$head(
			A2(
				$elm$core$List$filter,
				$elm$core$List$member(c),
				w.ao));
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
var $elm$core$List$sortWith = _List_sortWith;
var $author$project$Domain$World$openSpot = function (w) {
	var placed = A2(
		$elm$core$List$map,
		A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $author$project$Domain$Pond$waterTile),
		$author$project$Domain$WaterDict$toList(w.iv));
	var distance = function (c) {
		var t = $author$project$Domain$Pond$waterTile(c);
		return A2(
			$elm$core$Maybe$withDefault,
			1000,
			$elm$core$List$minimum(
				A2(
					$elm$core$List$map,
					function (p) {
						return A2($elm$core$Basics$pow, p.cq - t.cq, 2) + A2($elm$core$Basics$pow, p.cr - t.cr, 2);
					},
					placed)));
	};
	var dd = $author$project$Domain$World$drawdownNow(w);
	var free = function (c) {
		return (!A2($author$project$Domain$WaterDict$member, c, w.iv)) && (_Utils_eq(
			A2($author$project$Domain$World$fenceAt, c, w),
			$elm$core$Maybe$Nothing) && (!_Utils_eq(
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
					fo: d,
					dZ: $author$project$Domain$Pond$waterTile(c).dZ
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
					A2($elm$core$List$filter, free, $author$project$Domain$Pond$waterCells)))));
};
var $author$project$Domain$Trap$Trap = $elm$core$Basics$identity;
var $author$project$Domain$Trap$set = F2(
	function (gear, k) {
		return {dy: gear, b2: k};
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
							iv: A3(
								$author$project$Domain$WaterDict$insert,
								c,
								A2(
									$author$project$Domain$Trap$set,
									$author$project$Domain$World$gear(w),
									0),
								w.iv)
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
			{dy: gear});
	});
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
var $author$project$Domain$World$trapsOwned = function (w) {
	return A2(
		$elm$core$Maybe$withDefault,
		0,
		$elm$core$List$maximum(
			A2($elm$core$List$map, $author$project$Domain$Skill$cages, w.bp)));
};
var $author$project$Domain$Trap$upgrade = function (_v0) {
	var t = _v0;
	return _Utils_update(
		t,
		{b2: 1});
};
var $author$project$Domain$World$readyTraps = function (w) {
	var placed = _Utils_eq(w.e3, $author$project$Domain$Water$Full) ? A2(
		$author$project$Domain$World$placeCages,
		$author$project$Domain$World$trapsOwned(w) - $author$project$Domain$WaterDict$size(w.iv),
		w) : w;
	var better = _Utils_update(
		placed,
		{
			iv: A2(
				$author$project$Domain$WaterDict$map,
				$author$project$Domain$Trap$regear(
					$author$project$Domain$World$gear(w)),
				placed.iv)
		});
	return _Utils_update(
		better,
		{
			iv: A3(
				$elm$core$List$foldl,
				function (_v0) {
					var c = _v0.a;
					var trap = _v0.b;
					return A2(
						$author$project$Domain$WaterDict$insert,
						c,
						$author$project$Domain$Trap$upgrade(trap));
				},
				better.iv,
				$author$project$Domain$World$conversionTargets(better))
		});
};
var $author$project$Domain$Management$chargeOf = F2(
	function (charged, crew) {
		if (!charged) {
			return crew.$7;
		} else {
			return crew.dp;
		}
	});
var $author$project$Domain$Management$rechargeSpeed = function (crew) {
	return 0.55 + (0.15 * crew.e2);
};
var $author$project$Domain$Management$setCharge = F3(
	function (charged, c, crew) {
		if (!charged) {
			return _Utils_update(
				crew,
				{$7: c});
		} else {
			return _Utils_update(
				crew,
				{dp: c});
		}
	});
var $author$project$Domain$Management$recharge = function (crew) {
	var speed = $author$project$Domain$Management$rechargeSpeed(crew);
	var step = F2(
		function (charged, acc) {
			var spec = $author$project$Domain$Management$chargeSpec(charged);
			var c = A2($author$project$Domain$Management$chargeOf, charged, crew);
			if (_Utils_cmp(c.aW, spec.b5) > -1) {
				return acc;
			} else {
				var p = c.cb + (speed / spec.cV);
				return (p >= 1) ? A3(
					$author$project$Domain$Management$setCharge,
					charged,
					{
						cb: (_Utils_cmp(c.aW + 1, spec.b5) > -1) ? 0 : (p - 1),
						aW: c.aW + 1
					},
					acc) : A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{cb: p}),
					acc);
			}
		});
	return A3(
		$elm$core$List$foldl,
		step,
		crew,
		_List_fromArray(
			[0, 1]));
};
var $author$project$Domain$Skill$DrainingTogether = 13;
var $author$project$Domain$World$KaiboriPlan = 0;
var $author$project$Domain$Story$KaiboriStarted = {$: 9};
var $author$project$Domain$Management$OutOfSeason = function (a) {
	return {$: 4, a: a};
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
var $author$project$Domain$Management$WaterBusy = {$: 5};
var $author$project$Domain$World$requireWaterFull = function (w) {
	return _Utils_eq(w.e3, $author$project$Domain$Water$Full) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err($author$project$Domain$Management$WaterBusy);
};
var $author$project$Domain$World$startKaibori = function (w) {
	return A2(
		$elm$core$Result$map,
		function (_v2) {
			return _Utils_Tuple2(
				_Utils_update(
					w,
					{
						b1: 0,
						cL: A2(
							$elm$core$List$cons,
							$author$project$Domain$Calendar$gameYear(w.g7),
							w.cL),
						e3: $author$project$Domain$Water$Draining(0)
					}),
				_List_fromArray(
					[$author$project$Domain$Story$KaiboriStarted]));
		},
		A2(
			$elm$core$Result$andThen,
			function (_v1) {
				return A2(
					$elm$core$List$member,
					$author$project$Domain$Calendar$gameYear(w.g7),
					w.cL) ? $elm$core$Result$Err(
					$author$project$Domain$Management$OutOfSeason('池干しは1シーズンに1回までです。池の生きものや農業への影響も考えましょう')) : $elm$core$Result$Ok(0);
			},
			A2(
				$elm$core$Result$andThen,
				function (_v0) {
					return $author$project$Domain$Water$kaiboriSeason(w.g7) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err(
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
	var year = $author$project$Domain$Calendar$gameYear(w.g7);
	return (_Utils_eq(w.bt, $elm$core$Maybe$Nothing) && (A2($author$project$Domain$World$knows, 13, w) && ((!A2($elm$core$List$member, year, w.cK)) && (!_Utils_eq(
		$elm$core$Result$toMaybe(
			$author$project$Domain$World$startKaibori(w)),
		$elm$core$Maybe$Nothing))))) ? _Utils_update(
		w,
		{
			cK: A2($elm$core$List$cons, year, w.cK),
			bt: $elm$core$Maybe$Just(0)
		}) : w;
};
var $author$project$Domain$Calendar$isWeekStart = function (_v0) {
	var d = _v0;
	return !A2($elm$core$Basics$modBy, 7, d);
};
var $author$project$Domain$World$weekly = function (w) {
	if ($author$project$Domain$Calendar$isWeekStart(w.g7)) {
		var cpue = (w.aX.cn > 0) ? $elm$core$Maybe$Just(w.aX.cy / w.aX.cn) : $elm$core$Maybe$Nothing;
		return $author$project$Domain$World$recordSnapshot(
			_Utils_update(
				w,
				{
					bJ: cpue,
					aX: {cy: 0, cn: 0}
				}));
	} else {
		return w;
	}
};
var $author$project$Domain$World$step = function (world) {
	var before = $author$project$Domain$World$observe(world);
	var _v0 = $author$project$Domain$World$stepEcology(world);
	var w1 = _v0.a;
	var ecoStories = _v0.b;
	var w2 = $author$project$Domain$World$weekly(
		$author$project$Domain$World$clubSearch(
			$author$project$Domain$World$readyTraps(
				_Utils_update(
					w1,
					{
						ac: $author$project$Domain$Management$recharge(w1.ac),
						a4: $author$project$Domain$Disturbance$calmDown(w1.a4)
					}))));
	return A2(
		$elm$core$Tuple$mapFirst,
		A2(
			$elm$core$Basics$composeR,
			$author$project$Domain$World$earn(world),
			$author$project$Domain$World$refreshPlan),
		A3($author$project$Domain$World$narrate, before, w2, ecoStories));
};
var $author$project$Main$advance = F2(
	function (dt, model) {
		if ($author$project$Main$running(model)) {
			var progress = model.bi + ((A2($elm$core$Basics$min, 250, dt) / 1000) * $author$project$Main$daysPerSecond);
			if (progress >= 1) {
				var _v0 = $author$project$Domain$World$step(model.f);
				var world = _v0.a;
				var stories = _v0.b;
				return A2(
					$author$project$Main$receive,
					stories,
					_Utils_update(
						model,
						{bi: progress - 1, f: world}));
			} else {
				return _Utils_update(
					model,
					{bi: progress});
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
				aA: A2(
					$elm$core$List$filter,
					function (p) {
						return p.r < 1500;
					},
					A2(
						$elm$core$List$map,
						function (p) {
							return _Utils_update(
								p,
								{r: p.r + dt});
						},
						model.aA)),
				bv: A2($elm$core$Basics$max, 0, model.bv - dt),
				K: A2(
					$elm$core$Maybe$andThen,
					function (t) {
						return (t.r > 3500) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(t);
					},
					A2(
						$elm$core$Maybe$map,
						function (t) {
							return _Utils_update(
								t,
								{r: t.r + dt});
						},
						model.K))
			});
	});
var $author$project$Domain$Command$Gather = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Command$LayFence = function (a) {
	return {$: 3, a: a};
};
var $author$project$Domain$Shop$Fence = {$: 1};
var $author$project$Domain$Skill$BurrowDigging = 4;
var $author$project$Domain$Story$CarpReleased = {$: 12};
var $author$project$Domain$Management$InsideFence = {$: 14};
var $author$project$Domain$Management$NoTrapHere = {$: 8};
var $author$project$Domain$Command$ReleaseCarp = {$: 6};
var $author$project$Domain$Management$TrapAlreadyThere = {$: 9};
var $author$project$Domain$World$burrowedAt = F2(
	function (i, w) {
		var c = A2($author$project$Domain$World$patchAt, i, w).g;
		return $author$project$Domain$Crayfish$burrowed(c) + $author$project$Domain$Crayfish$brooding(c);
	});
var $author$project$Domain$Management$Derby = {$: 2};
var $author$project$Domain$Management$NoCharge = F2(
	function (a, b) {
		return {$: 3, a: a, b: b};
	});
var $author$project$Domain$Management$Charged = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$OncePerSeason = {$: 3};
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
					return $author$project$Domain$Management$Charged(1);
			}
		case 2:
			return $author$project$Domain$Management$Charged(0);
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
			return (c.aW > 0) ? $elm$core$Result$Ok(
				A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{aW: c.aW - 1}),
					crew)) : $elm$core$Result$Err(
				A2(
					$author$project$Domain$Management$NoCharge,
					method,
					((1 - c.cb) * $author$project$Domain$Management$chargeSpec(charged).cV) / $author$project$Domain$Management$rechargeSpeed(crew)));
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
					{ac: crew});
			},
			A2($author$project$Domain$Management$useCharge, method, w.ac));
	});
var $author$project$Domain$World$derbyReady = function (w) {
	return A2(
		$elm$core$Result$andThen,
		function (_v1) {
			return A2($author$project$Domain$World$withCharge, $author$project$Domain$Management$Derby, w);
		},
		A2(
			$elm$core$Result$andThen,
			function (_v0) {
				return ($author$project$Domain$Crayfish$activity(
					$author$project$Domain$World$waterTemperature(w)) < 0.3) ? $elm$core$Result$Err(
					$author$project$Domain$Management$OutOfSeason('水温が低く、ザリガニが釣れない季節です（春〜秋に開催しましょう）')) : $elm$core$Result$Ok(0);
			},
			$author$project$Domain$World$requireWaterFull(w)));
};
var $author$project$Domain$World$digSign = 0.05;
var $author$project$Domain$Shop$plantingAmount = 0.25;
var $author$project$Domain$World$enclose = F2(
	function (cells, w) {
		var plant = function (i) {
			return A2(
				$author$project$Domain$WaterMap$update,
				i,
				function (p) {
					return _Utils_update(
						p,
						{
							eK: A2(
								$elm$core$Basics$max,
								p.eK,
								A2(
									$elm$core$Basics$min,
									$author$project$Domain$Pond$plantCeiling(
										$author$project$Domain$Pond$waterTile(i)),
									p.eK + $author$project$Domain$Shop$plantingAmount))
						});
				});
		};
		return _Utils_update(
			w,
			{
				ao: A2($elm$core$List$cons, cells, w.ao),
				n: A3($elm$core$List$foldl, plant, w.n, cells)
			});
	});
var $author$project$Domain$Story$CatchRules = {$: 13};
var $author$project$Domain$World$fishingDerby = function (w) {
	var year = $author$project$Domain$Calendar$gameYear(w.g7);
	var dd = $author$project$Domain$World$drawdownNow(w);
	var act = $author$project$Domain$Crayfish$activity(
		$author$project$Domain$World$waterTemperature(w));
	var _v0 = A2(
		$author$project$Domain$World$mapWaterWithCatch,
		F2(
			function (t, p) {
				if ((t.dZ !== 2) && (!_Utils_eq(
					A2($author$project$Domain$Pond$footing, dd, t),
					$author$project$Domain$Pond$Exposed))) {
					var c = p.g;
					var caught = function (st) {
						return ((A2(
							$author$project$Domain$Crayfish$get,
							A2($author$project$Domain$Crayfish$Adult, st, 0),
							c) * 0.3) * act) * A3(
							$author$project$Domain$Crayfish$catchRate,
							2,
							{fa: 1, hI: 0},
							A2($author$project$Domain$Crayfish$Adult, st, 0));
					};
					var ca = caught(0) + caught(1);
					return _Utils_Tuple2(
						_Utils_update(
							p,
							{
								g: A3(
									$author$project$Domain$Crayfish$update,
									A2($author$project$Domain$Crayfish$Adult, 1, 0),
									function (v) {
										return v - caught(1);
									},
									A3(
										$author$project$Domain$Crayfish$update,
										A2($author$project$Domain$Crayfish$Adult, 0, 0),
										function (v) {
											return v - caught(0);
										},
										c))
							}),
						ca);
				} else {
					return _Utils_Tuple2(p, 0);
				}
			}),
		w.n);
	var patches = _v0.a;
	var got = _v0.b;
	var joined = ((got >= 30) && (!A2($elm$core$List$member, year, w.cB))) ? _List_fromArray(
		[
			A2(
			$author$project$Domain$Story$VolunteersJoined,
			1,
			'釣り大会で' + ($elm$core$String$fromInt(
				$elm$core$Basics$round(got)) + '匹釣れました。楽しかった参加者が仲間になってくれました。'))
		]) : _List_Nil;
	return _Utils_Tuple2(
		_Utils_update(
			w,
			{
				dg: A3($author$project$Domain$World$tally, $author$project$Domain$Management$Derby, got, w.dg),
				cB: A2($elm$core$List$cons, year, w.cB),
				n: patches
			}),
		_Utils_ap(
			joined,
			A2($elm$core$List$member, $author$project$Domain$Story$CatchRules, w.aF) ? _List_Nil : _List_fromArray(
				[$author$project$Domain$Story$CatchRules])));
};
var $author$project$Domain$Management$Bare = 0;
var $author$project$Domain$Skill$DipNetting = 2;
var $author$project$Domain$Management$Net = 1;
var $author$project$Domain$World$hand = function (w) {
	return A2($author$project$Domain$World$knows, 2, w) ? 1 : 0;
};
var $author$project$Domain$Management$DipNet = 1;
var $author$project$Domain$Management$handTool = function (hand) {
	if (!hand) {
		return 0;
	} else {
		return 1;
	}
};
var $author$project$Domain$World$learn = F2(
	function (s, w) {
		var known = _Utils_update(
			w,
			{
				bp: A2($elm$core$List$cons, s, w.bp)
			});
		var crew = w.ac;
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
			case 12:
				return _Utils_update(
					known,
					{
						ac: _Utils_update(
							crew,
							{
								e2: A2($elm$core$Basics$min, $author$project$Domain$Management$maxVolunteers, crew.e2 + 3)
							})
					});
			default:
				return known;
		}
	});
var $author$project$Domain$Management$AlreadyLearned = {$: 0};
var $author$project$Domain$Management$NeedsSkill = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$NotEnoughPoints = function (a) {
	return {$: 2, a: a};
};
var $author$project$Domain$Skill$CageTrapping = 5;
var $author$project$Domain$Skill$Community = 2;
var $author$project$Domain$Skill$FishingDay = 11;
var $author$project$Domain$Skill$ManyCages = 7;
var $author$project$Domain$Skill$MoreCages = 6;
var $author$project$Domain$Skill$Node = F6(
	function (branch, parent, cost, icon, label, description) {
		return {ff: branch, fl: cost, fp: description, fB: icon, ek: label, gh: parent};
	});
var $author$project$Domain$Skill$Restoring = 3;
var $author$project$Domain$Skill$Searching = 0;
var $author$project$Domain$Skill$Trapping = 1;
var $author$project$Domain$Skill$WeedFence = 14;
var $author$project$Domain$Skill$moreCages = function (step) {
	return 'かご罠を' + ($elm$core$String$fromInt($author$project$Domain$Management$cagesPerStep) + ('個増やし、合わせて' + ($elm$core$String$fromInt(step * $author$project$Domain$Management$cagesPerStep) + '個にする。')));
};
var $author$project$Domain$Skill$node = function (skill) {
	switch (skill) {
		case 0:
			return A6($author$project$Domain$Skill$Node, 0, $elm$core$Maybe$Nothing, 1, '✋', '手際よく', '探って捕るときの手際がよくなり、1回に捕れる数の上限が、始めの1.5倍になる。ザリガニが多いほど効く。');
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
				$elm$core$Maybe$Just(0),
				2,
				'🥅',
				'たも網',
				'手づかみの代わりに、たも網で探る。手の届かない中深の水草ぎわまですくえ、稚ザリもまとめて捕れる。');
		case 3:
			return A6(
				$author$project$Domain$Skill$Node,
				0,
				$elm$core$Maybe$Just(1),
				2,
				'👀',
				'隠れ場所を読む',
				'石や水草の陰など、ザリガニのいそうな所が分かり、1.5倍見つけやすくなる。数が減ってきたときほど効く。');
		case 4:
			return A6(
				$author$project$Domain$Skill$Node,
				0,
				$elm$core$Maybe$Just(2),
				5,
				'⛏️',
				'巣穴掘り',
				'シャベルで巣穴を掘る。冬ごもりの個体や、巣穴で卵や子を抱えたメスは、罠にも網にもほとんど入らない。巣穴のある浅い所を探ると、準備ができていれば先に掘る。');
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
				'罠を増やす',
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
				'🕸️',
				'罠を増やす III',
				$author$project$Domain$Skill$moreCages(4) + '約9mおきに並び、岸のどこにいても近くに罠がある。');
		case 9:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(5),
				3,
				'🐟',
				'餌と網目の改良',
				'すべての罠に効く。においの強い魚のあらで、誘う力が1.6倍になる。さらに罠の内側に目の細かい網（5mm目）を張る。逃げていた小さな成体（2.5倍）や稚ザリ（1.9倍）が、罠に残るようになる。それでも、罠だけで根絶するのはむずかしい。');
		case 10:
			return A6(
				$author$project$Domain$Skill$Node,
				1,
				$elm$core$Maybe$Just(9),
				5,
				'⚙️',
				'連続捕獲装置',
				'かご罠のうち、まわりにザリガニが多い' + ($elm$core$String$fromInt($author$project$Domain$Management$conversionSet) + '個を改造する。明るい部屋の餌で誘い、暗い部屋へ移った個体は戻れないので、入口の部屋がいつも空いている。モデル：NPO法人シナイモツゴ郷の会の連続捕獲装置（実物の使用には都道府県の特別採捕許可が必要）。'));
		case 11:
			return A6($author$project$Domain$Skill$Node, 2, $elm$core$Maybe$Nothing, 1, '🎣', '釣り大会', '棚に「釣り大会」が並ぶ。岸辺の大きな個体がまとめて釣れ、年に1度、参加者が1人協力者に加わる。');
		case 12:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Just(11),
				2,
				'👥',
				'駆除の会',
				'協力者が3人増え、毎日、2人に1回ぶん浅場を手づかみで探ってくれる。協力者は、池が良くなるほど増える。');
		case 13:
			return A6(
				$author$project$Domain$Skill$Node,
				2,
				$elm$core$Maybe$Just(12),
				5,
				'🚰',
				'池干しと駆除',
				'ため池を管理する人たちと話し合い、池干し（底の泥を出して水をためる量を保つための作業）に合わせて駆除できるようにする。10月中旬に、この冬に行うかを聞かれる。');
		case 14:
			return A6($author$project$Domain$Skill$Node, 3, $elm$core$Maybe$Nothing, 1, '🥬', '水草の囲い', '棚に「水草の囲い」が並ぶ。浅場をネットで囲ってザリガニを入れず、中に水草の苗を植える。');
		default:
			return A6(
				$author$project$Domain$Skill$Node,
				3,
				$elm$core$Maybe$Just(14),
				2,
				'🪣',
				'避難ビオトープ',
				'棚に「避難ビオトープ」が並ぶ。池のそばに水草を植えた容器を置き、ヤゴとミズカマキリの避難先にする。');
	}
};
var $author$project$Domain$Skill$cost = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fl;
	});
var $author$project$Domain$Skill$label = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.ek;
	});
var $author$project$Domain$Skill$parent = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.gh;
	});
var $author$project$Domain$World$pointsLeft = function (w) {
	return $author$project$Domain$World$pointsEarned(w) - $elm$core$List$sum(
		A2($elm$core$List$map, $author$project$Domain$Skill$cost, w.bp));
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
			if (!waiting.$) {
				var p = waiting.a;
				return $elm$core$Result$Err(
					$author$project$Domain$Management$NeedsSkill(
						$author$project$Domain$Skill$label(p)));
			} else {
				return (missing > 0) ? $elm$core$Result$Err(
					$author$project$Domain$Management$NotEnoughPoints(missing)) : $elm$core$Result$Ok(0);
			}
		}
	});
var $author$project$Domain$Management$PlotTaken = {$: 13};
var $elm$core$Result$fromMaybe = F2(
	function (err, maybe) {
		if (!maybe.$) {
			var v = maybe.a;
			return $elm$core$Result$Ok(v);
		} else {
			return $elm$core$Result$Err(err);
		}
	});
var $author$project$Domain$Shop$plotDepth = 0.6;
var $author$project$Domain$World$plotAt = F2(
	function (c, w) {
		var free = function (i) {
			return _Utils_eq(
				A2($author$project$Domain$World$fenceAt, i, w),
				$elm$core$Maybe$Nothing) && (!A2($author$project$Domain$WaterDict$member, i, w.iv));
		};
		var block = function (_v1) {
			var dx = _v1.a;
			var dy = _v1.b;
			return A2(
				$elm$core$List$filterMap,
				function (_v0) {
					var x = _v0.a;
					var y = _v0.b;
					return A2(
						$elm$core$Maybe$andThen,
						$author$project$Domain$Pond$water,
						A2(
							$author$project$Domain$Pond$offset,
							_Utils_Tuple2(x - dx, y - dy),
							$author$project$Domain$Pond$cellOf(c)));
				},
				_List_fromArray(
					[
						_Utils_Tuple2(0, 0),
						_Utils_Tuple2(1, 0),
						_Utils_Tuple2(0, 1),
						_Utils_Tuple2(1, 1)
					]));
		};
		var shallow = A2(
			$elm$core$List$filter,
			function (cells) {
				return ($elm$core$List$length(cells) === 4) && A2(
					$elm$core$List$all,
					function (i) {
						return _Utils_cmp(
							$author$project$Domain$Pond$waterTile(i).cu,
							$author$project$Domain$Shop$plotDepth) < 0;
					},
					cells);
			},
			A2(
				$elm$core$List$map,
				block,
				_List_fromArray(
					[
						_Utils_Tuple2(0, 0),
						_Utils_Tuple2(1, 0),
						_Utils_Tuple2(0, 1),
						_Utils_Tuple2(1, 1)
					])));
		return $elm$core$List$isEmpty(shallow) ? $elm$core$Result$Err($author$project$Domain$Management$NotShallow) : A2(
			$elm$core$Result$fromMaybe,
			$author$project$Domain$Management$PlotTaken,
			$elm$core$List$head(
				A2(
					$elm$core$List$filter,
					$elm$core$List$all(free),
					shallow)));
	});
var $author$project$Domain$World$movedFence = F3(
	function (from, to, w) {
		return A2(
			$author$project$Domain$World$plotAt,
			to,
			_Utils_update(
				w,
				{
					ao: A2(
						$elm$core$List$filter,
						A2(
							$elm$core$Basics$composeL,
							$elm$core$Basics$not,
							$elm$core$List$member(from)),
						w.ao)
				}));
	});
var $author$project$Domain$Management$NotOnShelf = {$: 10};
var $author$project$Domain$Management$TooExpensive = function (a) {
	return {$: 11, a: a};
};
var $author$project$Domain$Shop$price = F2(
	function (ware, count) {
		var from = F2(
			function (base, growth) {
				return $elm$core$Basics$round(
					base * A2($elm$core$Basics$pow, growth, count));
			});
		if (ware.$ === 1) {
			return A2(from, 80, 1.2);
		} else {
			var goods = ware.a;
			switch (goods) {
				case 0:
					return A2(from, 40, 1.5);
				case 1:
					return A2(from, 30, 1);
				default:
					return A2(from, 80, 1.4);
			}
		}
	});
var $author$project$Domain$World$priceOf = F2(
	function (ware, w) {
		return A2(
			$author$project$Domain$Shop$price,
			ware,
			A2($author$project$Domain$World$boughtCount, ware, w));
	});
var $author$project$Domain$Shop$Carp = 1;
var $author$project$Domain$Shop$FishingDerby = 0;
var $author$project$Domain$Skill$RefugeTub = 15;
var $author$project$Domain$Shop$limit = function (ware) {
	if (ware.$ === 1) {
		return $elm$core$Maybe$Just(10);
	} else {
		if (ware.a === 2) {
			var _v1 = ware.a;
			return $elm$core$Maybe$Just(5);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	}
};
var $author$project$Domain$World$shelf = function (w) {
	var inStock = function (ware) {
		return A2(
			$elm$core$Maybe$withDefault,
			true,
			A2(
				$elm$core$Maybe$map,
				function (most) {
					return _Utils_cmp(
						A2($author$project$Domain$World$boughtCount, ware, w),
						most) < 0;
				},
				$author$project$Domain$Shop$limit(ware)));
	};
	var offer = F2(
		function (cond, ware) {
			return (cond && inStock(ware)) ? $elm$core$Maybe$Just(ware) : $elm$core$Maybe$Nothing;
		});
	return A2(
		$elm$core$List$filterMap,
		$elm$core$Basics$identity,
		_List_fromArray(
			[
				A2(
				offer,
				A2($author$project$Domain$World$knows, 11, w),
				$author$project$Domain$Shop$Goods(0)),
				A2(
				offer,
				A2($author$project$Domain$World$knows, 14, w),
				$author$project$Domain$Shop$Fence),
				A2(
				offer,
				A2($author$project$Domain$World$knows, 15, w),
				$author$project$Domain$Shop$Goods(2)),
				A2(
				offer,
				true,
				$author$project$Domain$Shop$Goods(1))
			]));
};
var $author$project$Domain$World$pay = F2(
	function (ware, w) {
		var cost = A2($author$project$Domain$World$priceOf, ware, w);
		return (!A2(
			$elm$core$List$member,
			ware,
			$author$project$Domain$World$shelf(w))) ? $elm$core$Result$Err($author$project$Domain$Management$NotOnShelf) : ((_Utils_cmp(w.bd, cost) < 0) ? $elm$core$Result$Err(
			$author$project$Domain$Management$TooExpensive(cost - w.bd)) : $elm$core$Result$Ok(
			_Utils_update(
				w,
				{
					cw: A2($elm$core$List$cons, ware, w.cw),
					bd: w.bd - cost
				})));
	});
var $author$project$Domain$WaterDict$remove = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$remove,
			$author$project$Domain$Pond$ordinal(c),
			d);
	});
var $author$project$Domain$World$trapsWorking = function (w) {
	return _Utils_eq(w.e3, $author$project$Domain$Water$Full);
};
var $author$project$Domain$World$applyCommand = F2(
	function (cmd, w) {
		switch (cmd.$) {
			case 0:
				var i = cmd.a;
				var _v2 = (A2($author$project$Domain$World$knows, 4, w) && (_Utils_cmp(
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
							A2($author$project$Domain$World$catchAround, 2, i),
							A2(
								$author$project$Domain$World$withCharge,
								$author$project$Domain$Management$Catch(2),
								w)))) : _Utils_Tuple2(w, false);
				var dug = _v2.a;
				var didDig = _v2.b;
				var _v3 = A3(
					$author$project$Domain$World$catchAround,
					$author$project$Domain$Management$handTool(
						$author$project$Domain$World$hand(w)),
					i,
					dug);
				if (!_v3.$) {
					var w_ = _v3.a;
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w_, _List_Nil));
				} else {
					var r = _v3.a;
					return didDig ? $elm$core$Result$Ok(
						_Utils_Tuple2(dug, _List_Nil)) : $elm$core$Result$Err(r);
				}
			case 1:
				var s = cmd.a;
				return A2(
					$elm$core$Result$map,
					function (_v4) {
						return _Utils_Tuple2(
							A2($author$project$Domain$World$learn, s, w),
							_List_Nil);
					},
					A2($author$project$Domain$World$learnable, s, w));
			case 2:
				var goods = cmd.a;
				return A2(
					$elm$core$Result$andThen,
					$author$project$Domain$World$deliver(goods),
					A2(
						$author$project$Domain$World$pay,
						$author$project$Domain$Shop$Goods(goods),
						w));
			case 3:
				var c = cmd.a;
				return A2(
					$elm$core$Result$map,
					function (w_) {
						return _Utils_Tuple2(w_, _List_Nil);
					},
					A2(
						$elm$core$Result$andThen,
						function (cells) {
							return A2(
								$elm$core$Result$map,
								$author$project$Domain$World$enclose(cells),
								A2($author$project$Domain$World$pay, $author$project$Domain$Shop$Fence, w));
						},
						A2(
							$elm$core$Result$andThen,
							function (_v5) {
								return A2($author$project$Domain$World$plotAt, c, w);
							},
							$author$project$Domain$World$requireWaterFull(w))));
			case 4:
				var from = cmd.a;
				var to = cmd.b;
				return A2(
					$elm$core$Result$map,
					function (cells) {
						return _Utils_Tuple2(
							_Utils_update(
								w,
								{
									ao: A2(
										$elm$core$List$map,
										function (old) {
											return A2($elm$core$List$member, from, old) ? cells : old;
										},
										w.ao)
								}),
							_List_Nil);
					},
					A2(
						$elm$core$Result$andThen,
						function (_v6) {
							return A3($author$project$Domain$World$movedFence, from, to, w);
						},
						$author$project$Domain$World$requireWaterFull(w)));
			case 5:
				var from = cmd.a;
				var to = cmd.b;
				var _v7 = A2($author$project$Domain$WaterDict$get, from, w.iv);
				if (_v7.$ === 1) {
					return $elm$core$Result$Err($author$project$Domain$Management$NoTrapHere);
				} else {
					var trap = _v7.a;
					return (!$author$project$Domain$World$trapsWorking(w)) ? $elm$core$Result$Err($author$project$Domain$Management$WaterBusy) : (_Utils_eq(from, to) ? $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil)) : (A2($author$project$Domain$WaterDict$member, to, w.iv) ? $elm$core$Result$Err($author$project$Domain$Management$TrapAlreadyThere) : (_Utils_eq(
						A2(
							$author$project$Domain$Pond$footing,
							$author$project$Domain$World$drawdownNow(w),
							$author$project$Domain$Pond$waterTile(to)),
						$author$project$Domain$Pond$Exposed) ? $elm$core$Result$Err($author$project$Domain$Management$NotSubmerged) : ((!_Utils_eq(
						A2($author$project$Domain$World$fenceAt, to, w),
						$elm$core$Maybe$Nothing)) ? $elm$core$Result$Err($author$project$Domain$Management$InsideFence) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{
									iv: A3(
										$author$project$Domain$WaterDict$insert,
										to,
										trap,
										A2($author$project$Domain$WaterDict$remove, from, w.iv))
								}),
							_List_Nil))))));
				}
			case 7:
				var yes = cmd.a;
				var _v8 = w.bt;
				if (!_v8.$) {
					var _v9 = _v8.a;
					return yes ? $author$project$Domain$World$startKaibori(
						_Utils_update(
							w,
							{bt: $elm$core$Maybe$Nothing})) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{bt: $elm$core$Maybe$Nothing}),
							_List_Nil));
				} else {
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil));
				}
			default:
				return A2(
					$elm$core$Result$map,
					function (_v10) {
						return _Utils_Tuple2(
							_Utils_update(
								w,
								{ec: w.ec + 3}),
							_List_fromArray(
								[$author$project$Domain$Story$CarpReleased]));
					},
					$author$project$Domain$World$requireWaterFull(w));
		}
	});
var $author$project$Domain$World$deliver = F2(
	function (goods, w) {
		var plain = function (w_) {
			return $elm$core$Result$Ok(
				_Utils_Tuple2(w_, _List_Nil));
		};
		switch (goods) {
			case 0:
				return A2(
					$elm$core$Result$map,
					$author$project$Domain$World$fishingDerby,
					$author$project$Domain$World$derbyReady(w));
			case 1:
				return A2($author$project$Domain$World$applyCommand, $author$project$Domain$Command$ReleaseCarp, w);
			default:
				return plain(w);
		}
	});
var $author$project$Domain$World$narrateCommand = F3(
	function (before, w, stories) {
		var all = stories;
		return _Utils_Tuple2(
			A3(
				$elm$core$List$foldl,
				$author$project$Domain$World$applyStory,
				_Utils_update(
					w,
					{
						aF: _Utils_ap(
							w.aF,
							A2(
								$elm$core$List$filter,
								function (s) {
									return _Utils_eq(s, $author$project$Domain$Story$CarpReleased) || _Utils_eq(s, $author$project$Domain$Story$CatchRules);
								},
								stories))
					}),
				all),
			all);
	});
var $author$project$Domain$World$apply = F2(
	function (cmd, w) {
		var before = $author$project$Domain$World$observe(w);
		return A2(
			$elm$core$Result$map,
			function (_v0) {
				var w_ = _v0.a;
				var stories = _v0.b;
				return A2(
					$elm$core$Tuple$mapFirst,
					$author$project$Domain$World$earn(w),
					A3($author$project$Domain$World$narrateCommand, before, w_, stories));
			},
			A2($author$project$Domain$World$applyCommand, cmd, w));
	});
var $author$project$Domain$Skill$icon = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fB;
	});
var $author$project$Domain$Shop$icon = function (ware) {
	if (ware.$ === 1) {
		return '🥬';
	} else {
		var goods = ware.a;
		switch (goods) {
			case 0:
				return '🎣';
			case 1:
				return '🐟';
			default:
				return '🪣';
		}
	}
};
var $author$project$Main$purchaseToast = F3(
	function (ware, gained, world) {
		var count = A2($author$project$Domain$World$boughtCount, ware, world);
		var news = function () {
			if (ware.$ === 1) {
				return 'ネットで囲い、中に水草の苗を植えました';
			} else {
				var goods = ware.a;
				switch (goods) {
					case 0:
						return '釣り大会で ' + ($elm$core$String$fromInt(
							$elm$core$Basics$round(gained)) + ' 匹釣れました');
					case 1:
						return 'コイを3匹放流しました（池のコイ ' + ($elm$core$String$fromInt(world.ec) + '匹）');
					default:
						return '池のそばに容器を置きました（' + ($elm$core$String$fromInt(count) + 'つ）');
				}
			}
		}();
		return $author$project$Domain$Shop$icon(ware) + (' ' + news);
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
				return '連続捕獲装置';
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
			var name = r.a;
			return '先に「' + (name + '」を習得しましょう');
		case 2:
			var missing = r.a;
			return 'スキルポイントがあと' + ($elm$core$String$fromInt(missing) + '足りません');
		case 10:
			return 'いまは棚に並んでいません';
		case 11:
			var missing = r.a;
			return '応援があと' + ($elm$core$String$fromInt(
				$elm$core$Basics$ceiling(missing)) + '足りません');
		case 12:
			return '水深60cm未満の浅場が2×2マス続く所を選びましょう';
		case 13:
			return '罠やほかの囲いと重なっています';
		case 14:
			return '囲いの中には罠を置けません';
		case 3:
			var method = r.a;
			var days = r.b;
			return $author$project$Domain$Management$methodLabel(method) + ('は準備中です（あと約' + ($elm$core$String$fromInt(
				A2(
					$elm$core$Basics$max,
					1,
					$elm$core$Basics$ceiling(days))) + '日）。協力者が増えると準備が速くなります'));
		case 4:
			var why = r.a;
			return why;
		case 5:
			return '池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう';
		case 6:
			return '水がない場所には罠を置けません';
		case 7:
			return 'ここは深すぎて届きません';
		case 8:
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
					{fo: d, dZ: t.dZ}));
		} else {
			return '干上がっている';
		}
	});
var $author$project$Domain$World$wariness = F2(
	function (c, w) {
		return A2($author$project$Domain$Disturbance$catchability, c, w.a4);
	});
var $author$project$Main$command = F3(
	function (cmd, popupCell, model) {
		var _v0 = A2($author$project$Domain$World$apply, cmd, model.f);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var world = _v1.a;
			var stories = _v1.b;
			var missText = function (cell) {
				return (A2($author$project$Domain$World$wariness, cell, model.f) < 0.6) ? '警戒して隠れた…' : '逃げられた…';
			};
			var gained = $author$project$Domain$World$totalCaught(world) - $author$project$Domain$World$totalCaught(model.f);
			var popups = function () {
				var _v3 = _Utils_Tuple2(cmd, popupCell);
				if (!_v3.b.$) {
					var cell = _v3.b.a;
					return A2(
						$elm$core$List$cons,
						{
							r: 0,
							fh: $author$project$Domain$Pond$cellOf(cell),
							O: (gained >= 0.5) ? ('+' + ($elm$core$String$fromInt(
								$elm$core$Basics$round(gained)) + '匹')) : missText(cell)
						},
						model.aA);
				} else {
					var _v4 = _v3.b;
					return model.aA;
				}
			}();
			var toast = function () {
				_v2$6:
				while (true) {
					switch (cmd.$) {
						case 7:
							if (!cmd.a) {
								return $elm$core$Maybe$Just(
									{r: 0, O: '🚰 今年の池干しは見送りました'});
							} else {
								break _v2$6;
							}
						case 1:
							var skill = cmd.a;
							return $elm$core$Maybe$Just(
								{
									r: 0,
									O: $author$project$Domain$Skill$icon(skill) + (' 「' + ($author$project$Domain$Skill$label(skill) + '」を習得しました'))
								});
						case 2:
							var goods = cmd.a;
							return $elm$core$Maybe$Just(
								{
									r: 0,
									O: A3(
										$author$project$Main$purchaseToast,
										$author$project$Domain$Shop$Goods(goods),
										gained,
										world)
								});
						case 3:
							return $elm$core$Maybe$Just(
								{
									r: 0,
									O: A3($author$project$Main$purchaseToast, $author$project$Domain$Shop$Fence, gained, world)
								});
						case 4:
							return $elm$core$Maybe$Just(
								{r: 0, O: '囲いを動かしました'});
						case 5:
							var c = cmd.b;
							return $elm$core$Maybe$Just(
								{
									r: 0,
									O: '罠を動かしました：' + A2($author$project$Main$sitingAt, c, model.f)
								});
						default:
							break _v2$6;
					}
				}
				return model.K;
			}();
			return A2(
				$author$project$Main$receive,
				stories,
				_Utils_update(
					model,
					{aA: popups, K: toast, f: world}));
		} else {
			var refusal = _v0.a;
			return _Utils_update(
				model,
				{
					K: $elm$core$Maybe$Just(
						{
							r: 0,
							O: $author$project$Domain$Management$refusalText(refusal)
						})
				});
		}
	});
var $author$project$Main$click = F2(
	function (cell, model) {
		var _v0 = _Utils_Tuple2(
			model.k,
			$author$project$Domain$Pond$water(cell));
		if (_v0.b.$ === 1) {
			if ((!_v0.a.$) && (_v0.a.a.$ === 2)) {
				var _v2 = _v0.a.a;
				var _v3 = _v0.b;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							K: $elm$core$Maybe$Just(
								{
									r: 0,
									O: $author$project$Domain$Management$refusalText($author$project$Domain$Management$NotShallow)
								})
						}),
					$elm$core$Platform$Cmd$none);
			} else {
				var _v4 = _v0.b;
				return _Utils_Tuple2(
					_Utils_update(
						model,
						{
							K: $elm$core$Maybe$Just(
								{r: 0, O: '池の中を選んでください'})
						}),
					$elm$core$Platform$Cmd$none);
			}
		} else {
			if ((!_v0.a.$) && (_v0.a.a.$ === 2)) {
				var _v1 = _v0.a.a;
				var c = _v0.b.a;
				var laid = A3(
					$author$project$Main$command,
					$author$project$Domain$Command$LayFence(c),
					$elm$core$Maybe$Nothing,
					model);
				return (_Utils_cmp(
					$elm$core$List$length(laid.f.cw),
					$elm$core$List$length(model.f.cw)) > 0) ? _Utils_Tuple2(
					_Utils_update(
						laid,
						{k: $elm$core$Maybe$Nothing}),
					$elm$core$Platform$Cmd$none) : _Utils_Tuple2(laid, $elm$core$Platform$Cmd$none);
			} else {
				var c = _v0.b.a;
				return (!_Utils_eq(
					A2($author$project$Domain$World$fenceAt, c, model.f),
					$elm$core$Maybe$Nothing)) ? _Utils_Tuple2(
					_Utils_update(
						model,
						{
							K: $elm$core$Maybe$Just(
								{r: 0, O: '水草の囲いです。ドラッグで動かせます'})
						}),
					$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
					A3(
						$author$project$Main$command,
						$author$project$Domain$Command$Gather(c),
						$elm$core$Maybe$Just(c),
						model),
					$elm$core$Platform$Cmd$none);
			}
		}
	});
var $elm$browser$Browser$Dom$getElement = _Browser_getElement;
var $author$project$Domain$World$obstacle = F2(
	function (ware, w) {
		var ready = function () {
			if (!ware.$) {
				switch (ware.a) {
					case 0:
						var _v3 = ware.a;
						return A2(
							$elm$core$Result$map,
							function (_v4) {
								return 0;
							},
							$author$project$Domain$World$derbyReady(w));
					case 1:
						var _v5 = ware.a;
						return $author$project$Domain$World$requireWaterFull(w);
					default:
						return $elm$core$Result$Ok(0);
				}
			} else {
				return $author$project$Domain$World$requireWaterFull(w);
			}
		}();
		var _v0 = A2(
			$elm$core$Result$andThen,
			function (_v1) {
				return A2($author$project$Domain$World$pay, ware, w);
			},
			ready);
		if (!_v0.$) {
			return $elm$core$Maybe$Nothing;
		} else {
			var r = _v0.a;
			return $elm$core$Maybe$Just(r);
		}
	});
var $author$project$Main$shelfPause = 700;
var $author$project$Domain$Pond$allTiles = $elm$core$Array$toList($author$project$Domain$Pond$tiles);
var $author$project$View$Scene$Ground$bedAt = function (depth) {
	return (-0.12) - (0.85 * depth);
};
var $author$project$View$Scene$Ground$bedOf = function (t) {
	return $author$project$View$Scene$Ground$bedAt(t.cu);
};
var $author$project$View$Scene$Ground$cellHeights = $elm$core$Array$fromList(
	A2(
		$elm$core$List$map,
		function (t) {
			var _v0 = t.eV;
			switch (_v0) {
				case 2:
					return $author$project$View$Scene$Ground$bedOf(t);
				case 1:
					return 0.45;
				default:
					return _Utils_eq(t.cr, $author$project$Domain$Pond$rows - 1) ? (-0.1) : (0.4 + (0.12 * $author$project$View$Scene$Palette$hash(t.gx * 5)));
			}
		},
		$author$project$Domain$Pond$allTiles));
var $author$project$View$Scene$Ground$outside = F2(
	function (x, y) {
		var rise = F3(
			function (from, to, v) {
				var k = A3($elm$core$Basics$clamp, 0, 1, (v - from) / (to - from));
				return (k * k) * (3 - (2 * k));
			});
		return (_Utils_cmp(y, -7) < 0) ? (-0.35) : ((((0.44 + (4.2 * A3(rise, 9, 21, y))) + (1.5 * A3(rise, 21, 32, y))) + (1.6 * A3(
			rise,
			14,
			24,
			$elm$core$Basics$abs(x)))) + ((0.12 * $elm$core$Basics$sin(x * 1.3)) * $elm$core$Basics$cos(y * 0.9)));
	});
var $author$project$View$Scene$Ground$height = F2(
	function (x, y) {
		var mix = F3(
			function (a, b, k) {
				return a + ((b - a) * k);
			});
		var ease = function (k) {
			return (k * k) * (3 - (2 * k));
		};
		var at = F2(
			function (cx, cy) {
				return ((cx < 0) || ((cy < 0) || ((_Utils_cmp(cx, $author$project$Domain$Pond$cols) > -1) || (_Utils_cmp(cy, $author$project$Domain$Pond$rows) > -1)))) ? A2($author$project$View$Scene$Ground$outside, cx - 11.5, 7.5 - cy) : A2(
					$elm$core$Maybe$withDefault,
					0,
					A2($elm$core$Array$get, (cy * $author$project$Domain$Pond$cols) + cx, $author$project$View$Scene$Ground$cellHeights));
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
		var scale = rect.a0 / st.a0;
		var level = $author$project$View$Scene$Ground$levelAt(
			$author$project$Domain$World$drawdownNow(world));
		var _v1 = _Utils_Tuple2((px - rect.cq) / scale, (py - rect.cr) / scale);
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
					A2($author$project$View$Scene$Ground$height, x, y)));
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
					A2($elm$core$Basics$pow, 24, 2)) < 0) ? $elm$core$Maybe$Just(cell) : $elm$core$Maybe$Nothing;
			},
			$author$project$View$PondScene$nearest(
				A2(
					$elm$core$List$map,
					function (t) {
						return _Utils_Tuple2(
							distance(t),
							t.fh);
					},
					$author$project$Domain$Pond$allTiles)));
	});
var $author$project$Main$touchedCell = F2(
	function (model, point) {
		return A2(
			$elm$core$Maybe$andThen,
			function (rect) {
				return A4($author$project$View$PondScene$cellAtPoint, model.cj, model.f, rect, point);
			},
			model.cU);
	});
var $author$project$Main$update = F2(
	function (msg, model) {
		update:
		while (true) {
			switch (msg.$) {
				case 0:
					return _Utils_Tuple2(
						A2(
							$author$project$Main$receive,
							_List_fromArray(
								[$author$project$Domain$Story$Welcome]),
							_Utils_update(
								model,
								{bc: 1})),
						$elm$core$Platform$Cmd$none);
				case 22:
					var width = msg.a;
					var height = msg.b;
					var flags = model.bl;
					var resized = _Utils_update(
						flags,
						{ap: height, a0: width});
					var _v1 = $author$project$Main$arrange(resized);
					var layout = _v1.a;
					var stage = _v1.b;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{k: $elm$core$Maybe$Nothing, bl: resized, cM: layout, cj: stage}),
						$elm$core$Platform$Cmd$none);
				case 20:
					return ((!$elm$core$List$isEmpty(model.ad)) || (!_Utils_eq(model.f.bt, $elm$core$Maybe$Nothing))) ? _Utils_Tuple2(model, $elm$core$Platform$Cmd$none) : ((!_Utils_eq(model.a8, $author$project$Main$NoPanel)) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{a8: $author$project$Main$NoPanel}),
						$elm$core$Platform$Cmd$none) : ((!_Utils_eq(model.k, $elm$core$Maybe$Nothing)) ? _Utils_Tuple2(
						_Utils_update(
							model,
							{k: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
						_Utils_update(
							model,
							{
								a8: $author$project$Main$Menu(
									$author$project$Main$ReportTab(0)),
								al: $elm$core$Maybe$Nothing
							}),
						$elm$core$Platform$Cmd$none)));
				case 19:
					var panel = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{k: $elm$core$Maybe$Nothing, a8: panel, al: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 21:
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
										cX: model.cX + (A2($elm$core$Basics$min, 100, dt) / 1000)
									}))),
						$elm$core$Platform$Cmd$none);
				case 1:
					var result = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								bq: function () {
									if (!result.$) {
										var looks = result.a;
										return $author$project$Main$Ready(looks);
									} else {
										return $author$project$Main$Unavailable;
									}
								}()
							}),
						$elm$core$Platform$Cmd$none);
				case 4:
					var cell = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{aq: cell}),
						$elm$core$Platform$Cmd$none);
				case 3:
					var cell = msg.a;
					return A2(
						$author$project$Main$click,
						cell,
						_Utils_update(
							model,
							{al: $elm$core$Maybe$Nothing}));
				case 5:
					var cell = msg.a;
					var _v3 = _Utils_Tuple2(
						model.k,
						$author$project$Domain$Pond$water(cell));
					if ((_v3.a.$ === 1) && (!_v3.b.$)) {
						var _v4 = _v3.a;
						var c = _v3.b.a;
						return A2($author$project$Domain$WaterDict$member, c, model.f.iv) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{
									k: $elm$core$Maybe$Just(
										$author$project$View$PondScene$CarryTrap(c)),
									aq: $elm$core$Maybe$Just(cell)
								}),
							$elm$core$Platform$Cmd$none) : ((!_Utils_eq(
							A2($author$project$Domain$World$fenceAt, c, model.f),
							$elm$core$Maybe$Nothing)) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{
									k: $elm$core$Maybe$Just(
										$author$project$View$PondScene$CarryFence(c)),
									aq: $elm$core$Maybe$Just(cell)
								}),
							$elm$core$Platform$Cmd$none) : _Utils_Tuple2(model, $elm$core$Platform$Cmd$none));
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 6:
					var cell = msg.a;
					var released = _Utils_update(
						model,
						{k: $elm$core$Maybe$Nothing});
					var _v5 = _Utils_Tuple2(
						model.k,
						$author$project$Domain$Pond$water(cell));
					_v5$4:
					while (true) {
						if (!_v5.a.$) {
							if (!_v5.b.$) {
								switch (_v5.a.a.$) {
									case 0:
										var from = _v5.a.a.a;
										var to = _v5.b.a;
										return _Utils_eq(from, to) ? _Utils_Tuple2(released, $elm$core$Platform$Cmd$none) : _Utils_Tuple2(
											A3(
												$author$project$Main$command,
												A2($author$project$Domain$Command$MoveTrap, from, to),
												$elm$core$Maybe$Nothing,
												released),
											$elm$core$Platform$Cmd$none);
									case 1:
										var from = _v5.a.a.a;
										var to = _v5.b.a;
										return _Utils_eq(from, to) ? _Utils_Tuple2(released, $elm$core$Platform$Cmd$none) : _Utils_Tuple2(
											A3(
												$author$project$Main$command,
												A2($author$project$Domain$Command$MoveFence, from, to),
												$elm$core$Maybe$Nothing,
												released),
											$elm$core$Platform$Cmd$none);
									default:
										break _v5$4;
								}
							} else {
								switch (_v5.a.a.$) {
									case 0:
										var _v6 = _v5.b;
										return _Utils_Tuple2(
											_Utils_update(
												released,
												{
													K: $elm$core$Maybe$Just(
														{
															r: 0,
															O: $author$project$Domain$Management$refusalText($author$project$Domain$Management$NotSubmerged)
														})
												}),
											$elm$core$Platform$Cmd$none);
									case 1:
										var _v7 = _v5.b;
										return _Utils_Tuple2(
											_Utils_update(
												released,
												{
													K: $elm$core$Maybe$Just(
														{
															r: 0,
															O: $author$project$Domain$Management$refusalText($author$project$Domain$Management$NotShallow)
														})
												}),
											$elm$core$Platform$Cmd$none);
									default:
										break _v5$4;
								}
							}
						} else {
							break _v5$4;
						}
					}
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				case 7:
					var _v8 = model.k;
					if ((!_v8.$) && (_v8.a.$ === 2)) {
						var _v9 = _v8.a;
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{k: $elm$core$Maybe$Nothing}),
							$elm$core$Platform$Cmd$none);
					}
				case 8:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{k: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 9:
					var cell = msg.a;
					var _v10 = A2(
						$author$project$Main$update,
						$author$project$Main$PressCell(cell),
						model);
					var m = _v10.a;
					return _Utils_Tuple2(
						_Utils_update(
							m,
							{
								aq: $elm$core$Maybe$Just(cell)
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
									cU: $elm$core$Maybe$Just(
										{a0: el.eg.a0, cq: el.eg.cq, cr: el.eg.cr})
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
								aq: A2(
									$author$project$Main$touchedCell,
									model,
									_Utils_Tuple2(px, py))
							}),
						$elm$core$Platform$Cmd$none);
				case 12:
					var px = msg.a;
					var py = msg.b;
					var lifted = function () {
						var _v14 = model.k;
						_v14$2:
						while (true) {
							if (!_v14.$) {
								switch (_v14.a.$) {
									case 0:
										var from = _v14.a.a;
										return $elm$core$Maybe$Just(from);
									case 1:
										var from = _v14.a.a;
										return $elm$core$Maybe$Just(from);
									default:
										break _v14$2;
								}
							} else {
								break _v14$2;
							}
						}
						return $elm$core$Maybe$Nothing;
					}();
					var _v12 = _Utils_Tuple2(
						lifted,
						A2(
							$author$project$Main$touchedCell,
							model,
							_Utils_Tuple2(px, py)));
					if (!_v12.a.$) {
						if (!_v12.b.$) {
							var from = _v12.a.a;
							var cell = _v12.b.a;
							if (_Utils_eq(
								$author$project$Domain$Pond$cellOf(from),
								cell)) {
								var $temp$msg = $author$project$Main$ClickCell(cell),
									$temp$model = _Utils_update(
									model,
									{k: $elm$core$Maybe$Nothing});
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
							var from = _v12.a.a;
							var _v13 = _v12.b;
							if (_Utils_eq(model.cU, $elm$core$Maybe$Nothing)) {
								var $temp$msg = $author$project$Main$ClickCell(
									$author$project$Domain$Pond$cellOf(from)),
									$temp$model = _Utils_update(
									model,
									{k: $elm$core$Maybe$Nothing});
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
								{k: $elm$core$Maybe$Nothing}),
							$elm$core$Platform$Cmd$none);
					}
				case 13:
					var cmd = msg.a;
					return _Utils_Tuple2(
						A3($author$project$Main$command, cmd, $elm$core$Maybe$Nothing, model),
						$elm$core$Platform$Cmd$none);
				case 14:
					var ware = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{al: ware}),
						$elm$core$Platform$Cmd$none);
				case 15:
					var ware = msg.a;
					if (model.bv > 0) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{bv: $author$project$Main$shelfPause}),
							$elm$core$Platform$Cmd$none);
					} else {
						if (!_Utils_eq(
							model.al,
							$elm$core$Maybe$Just(ware))) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{
										k: $elm$core$Maybe$Nothing,
										al: $elm$core$Maybe$Just(ware)
									}),
								$elm$core$Platform$Cmd$none);
						} else {
							var _v15 = _Utils_Tuple2(
								ware,
								A2($author$project$Domain$World$obstacle, ware, model.f));
							if (!_v15.b.$) {
								var refusal = _v15.b.a;
								return _Utils_Tuple2(
									_Utils_update(
										model,
										{
											K: $elm$core$Maybe$Just(
												{
													r: 0,
													O: $author$project$Domain$Management$refusalText(refusal)
												})
										}),
									$elm$core$Platform$Cmd$none);
							} else {
								if (!_v15.a.$) {
									var goods = _v15.a.a;
									var _v16 = _v15.b;
									var bought = A3(
										$author$project$Main$command,
										$author$project$Domain$Command$Buy(goods),
										$elm$core$Maybe$Nothing,
										_Utils_update(
											model,
											{k: $elm$core$Maybe$Nothing}));
									var next = $elm$core$List$head(
										A2(
											$elm$core$List$filter,
											$elm$core$Basics$eq(ware),
											$author$project$Domain$World$shelf(bought.f)));
									return _Utils_Tuple2(
										_Utils_update(
											bought,
											{
												al: next,
												bv: _Utils_eq(next, $elm$core$Maybe$Nothing) ? $author$project$Main$shelfPause : 0
											}),
										$elm$core$Platform$Cmd$none);
								} else {
									var _v17 = _v15.a;
									var _v18 = _v15.b;
									return _Utils_Tuple2(
										_Utils_update(
											model,
											{
												k: $elm$core$Maybe$Just($author$project$View$PondScene$CarryNew),
												aq: $elm$core$Maybe$Nothing,
												al: $elm$core$Maybe$Nothing,
												K: $elm$core$Maybe$Nothing
											}),
										$elm$core$Platform$Cmd$none);
								}
							}
						}
					}
				case 16:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{k: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 18:
					var story = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								ad: _Utils_ap(
									model.ad,
									_List_fromArray(
										[story]))
							}),
						$elm$core$Platform$Cmd$none);
				case 17:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								bi: 0,
								ad: A2($elm$core$List$drop, 1, model.ad)
							}),
						$elm$core$Platform$Cmd$none);
				default:
					var _v19 = function () {
						var flags = model.bl;
						return $author$project$Main$init(
							_Utils_update(
								flags,
								{gx: flags.gx + 1}));
					}();
					var fresh = _v19.a;
					return _Utils_Tuple2(
						A2(
							$author$project$Main$receive,
							_List_fromArray(
								[$author$project$Domain$Story$Welcome]),
							_Utils_update(
								fresh,
								{bq: model.bq, bc: 1})),
						$elm$core$Platform$Cmd$none);
			}
		}
	});
var $elm$json$Json$Encode$string = _Json_wrap;
var $elm$html$Html$Attributes$stringProperty = F2(
	function (key, string) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$string(string));
	});
var $elm$html$Html$Attributes$class = $elm$html$Html$Attributes$stringProperty('className');
var $author$project$Main$adultsWeekAgo = function (w) {
	return A2(
		$elm$core$Maybe$map,
		A2(
			$elm$core$Basics$composeR,
			function ($) {
				return $.g;
			},
			$author$project$Domain$Crayfish$adultsTotal),
		$elm$core$List$head(
			A2(
				$elm$core$List$filter,
				function (s) {
					return _Utils_cmp(
						s.a3,
						$author$project$Domain$Calendar$daysElapsed(w.g7) - 7) < 1;
				},
				w.cI)));
};
var $elm$html$Html$div = _VirtualDom_node('div');
var $author$project$Main$int = function (x) {
	return $elm$core$String$fromInt(
		$elm$core$Basics$round(x));
};
var $elm$html$Html$span = _VirtualDom_node('span');
var $elm$virtual_dom$VirtualDom$text = _VirtualDom_text;
var $elm$html$Html$text = $elm$virtual_dom$VirtualDom$text;
var $elm$html$Html$Attributes$title = $elm$html$Html$Attributes$stringProperty('title');
var $author$project$Main$crayfishCount = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	var change = A2(
		$elm$core$Maybe$withDefault,
		_Utils_Tuple2(0, 0),
		A2(
			$elm$core$Maybe$map,
			function (before) {
				return _Utils_Tuple2(t.gX - before, 0.02 * before);
			},
			$author$project$Main$adultsWeekAgo(w)));
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('pill crayfish-count'),
				$elm$html$Html$Attributes$title('池にいるアメリカザリガニの成体の数。内訳や推移は「メニュー」のグラフで見られます')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$span,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('🦞 ザリガニの成体 '),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('num')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Main$int(t.gX))
							])),
						$elm$html$Html$text('匹')
					])),
				function () {
				if ((!$elm$core$Basics$round(t.gX)) && ($elm$core$Basics$round(t.cJ) > 0)) {
					return A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('pill-note')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'稚ザリ ' + ($author$project$Main$int(t.cJ) + '匹'))
							]));
				} else {
					var diff = change.a;
					var slight = change.b;
					return ((diff >= 0.5) && (_Utils_cmp(diff, slight) > 0)) ? A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('trend up')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('▲'),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('trend-word')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(' 増えている')
									]))
							])) : (((_Utils_cmp(diff, -0.5) < 1) && (_Utils_cmp(diff, -slight) < 0)) ? A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('trend down')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text('▼'),
								A2(
								$elm$html$Html$span,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('trend-word')
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(' 減っている')
									]))
							])) : $elm$html$Html$text(''));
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
				'📅 ' + ($author$project$Domain$Calendar$format(w.g7) + ('（' + ($author$project$Domain$Calendar$seasonLabel(
					$author$project$Domain$Calendar$season(w.g7)) + '）')))),
				$author$project$Domain$Water$isLowered(w.e3) ? A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pill-note')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🚰 ' + $author$project$Domain$Water$label(w.e3))
					])) : $elm$html$Html$text('')
			]));
};
var $author$project$Main$CloseDialog = {$: 17};
var $author$project$Main$Restart = {$: 23};
var $author$project$Domain$Report$changes = function (r) {
	var plants = (_Utils_cmp(r.aQ.gj, r.gF.gj + 3) > -1) ? _List_fromArray(
		['水草が増えました。水草はトンボのヤゴやメダカのすみかになります。']) : _List_Nil;
	var n = $elm$core$String$fromInt;
	var sinceLastYear = function (ago) {
		return A2(
			$elm$core$List$filterMap,
			$elm$core$Basics$identity,
			_List_fromArray(
				[
					$elm$core$Maybe$Just(
					'前の年の同じころ、成体は約' + (n(ago.gX) + ('匹でした。いまは約' + (n(r.aQ.gX) + ('匹です' + ((_Utils_cmp(r.aQ.gX * 20, ago.gX * 21) > 0) ? '（増えています）。' : ((_Utils_cmp(r.aQ.gX * 2, ago.gX) < 1) ? '（半分以下に減りました）。' : '。'))))))),
					((_Utils_cmp(r.aQ.gX, ago.gX) < 0) && ((_Utils_cmp(r.aQ.cJ * 2, ago.cJ * 3) > 0) && (r.aQ.cJ > 200))) ? $elm$core$Maybe$Just('成体は減りましたが、稚ザリは増えています。大きな個体が減ると、共食いや餌の取り合いが減って、稚ザリが生き残りやすくなるためです。') : $elm$core$Maybe$Nothing,
					A2(
					$elm$core$Maybe$andThen,
					function (last) {
						return ((_Utils_cmp(r.dg, last) < 0) && (_Utils_cmp(r.aQ.gX, ago.gX) < 0)) ? $elm$core$Maybe$Just(
							'捕獲数は前の年の' + ($author$project$Domain$Calendar$seasonLabel(r.cY) + ('（' + (n(last) + '匹）より少なくなりました。池のザリガニが減ってきたためと考えられます。')))) : $elm$core$Maybe$Nothing;
					},
					ago.dg)
				]));
	};
	return _Utils_ap(
		A2(
			$elm$core$Maybe$withDefault,
			_List_Nil,
			A2($elm$core$Maybe$map, sinceLastYear, r.gW)),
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
var $author$project$Domain$Story$body = function (story) {
	switch (story.$) {
		case 0:
			return 'このため池では、特定外来生物アメリカザリガニが増えすぎて、水草が食べ尽くされ、メダカやゲンゴロウなどの在来の生きものが姿を消しつつあります。\n\n最初は「手づかみ」しかできません。浅瀬をクリックしてザリガニを捕まえましょう。1匹捕まえるごとに、地域から「応援」が1つ集まります。\n\n捕まえた数は「スキルポイント」にもなります。スキルのツリーで、技・罠・仲間・水辺の回復のうち、できることを選んで増やしましょう。\n\n応援は、画面の下の棚で、水草の囲いを作ったり、釣り大会を開いたりするのに使います。棚に並ぶ品は、習得したスキルで変わります。応援もポイントも、集まるのはザリガニを捕ったときだけです。\n\n目標は、ザリガニを根絶するか、低密度に抑えて水草と在来生物を回復させることです。';
		case 1:
			return 'ザリガニを捕まえた数が、スキルポイントになりました。「スキル」のツリーを開き、技・罠・仲間・水辺の回復のうち、どこから伸ばすかを選びましょう。\n\nポイントは、1つ得るたびに次までの数が増えます。すべてを習得するのは大変なので、いま池に要るものから選びましょう。';
		case 2:
			return '水温が10℃を下回ると、アメリカザリガニは活動が鈍り、岸の巣穴や泥の中でじっと冬を越します。この季節は罠にも入らず、釣りでも釣れません。\n\n逆に言えば、ザリガニが動かない冬は池干し（かいぼり）のチャンス。ただし巣穴に潜った個体は残ってしまいます。';
		case 3:
			return '水温が上がるとザリガニは巣穴から出て、活発にエサを探し始めます。夜間、水際の浅い場所で特によく活動します。\n\n罠は浅場や岸辺、特に堤の近くに置くと効果的です。';
		case 4:
			return '夏の終わりから秋はアメリカザリガニの主な繁殖期です。交尾を終えたメスは巣穴にこもり、100〜400個ほど（大きなメスでは500個を超えることも）の卵をお腹に抱えて守ります。\n\n卵を抱えたメスは巣穴にこもりがちで、罠にはなかなか入りません。産卵が始まる夏までにどれだけ成体を減らせたかが、来年の数を左右します。';
		case 5:
			return '孵化した稚ザリは、しばらく母親のお腹につかまって過ごした後、独り立ちします。ひと腹で300匹ほどの稚ザリが一度に出てきます。\n\nこれが「繁殖能力が高い」と言われる理由です。';
		case 6:
			var b = story.a;
			return ((b.gb > 1) ? ('見つけきれなかったメス' + ($elm$core$String$fromInt(b.gb) + '匹が')) : '見つけきれなかったメスが') + ('巣穴の中で卵を抱えていて、稚ザリ約' + ($elm$core$String$fromInt(b.cJ) + '匹がいっせいに出てきました。\n\n残りがわずか数匹でも、オスとメスが出会って交尾・産卵すれば、ひと腹で数百匹に戻ってしまいます。低密度になってからも捕獲を続けることが大切です。稚ザリは罠に入りにくいので、たも網で巣穴のまわりの浅場を探しましょう。'));
		case 7:
			return '大きなザリガニは、小さな稚ザリを食べてしまいます（共食い）。そのため、罠や釣りで大きな個体ばかりを捕ると、共食いが減って稚ザリが生き残りやすくなる「補償作用」が起こることがあります。\n\n稚ザリも捕れる「たも網」や、細目のトラップを組み合わせることが大切です。';
		case 8:
			return 'ザリガニの成体が最初の1割以下になりました。\n\n数が少なくなると、メスが交尾相手に出会えない「アリー効果」が働き、繁殖が追いつかなくなります。ここで手を緩めず駆除を続けることが根絶への近道です。\n\nただし、餌で誘う罠に入るのは、おもに大きな個体です。英国の川でザリガニ（シグナルザリガニ）を調べた研究では、ふつうの罠に入る大きさの個体は全体の2.3%しかおらず、繁殖できるのに罠にはほとんど入らない大きさの個体もいました。罠で数を減らすことはできても、罠だけで根絶するのはむずかしいのです。このゲームでも、成熟したばかりの小さな成体は罠にほとんど入らず、罠で大きな成体を減らすほど、残るのは小さな成体になります（「くわしい情報」のグラフの「小さな成体」）。ここからは、たも網で浅場を探したり、シャベルで巣穴を掘ったり、池干しをしたりと、ほかの方法も組み合わせましょう。水草や在来生物の回復にも注目しましょう。';
		case 9:
			return '池の水を抜き始めました。水位が下がると、浅場が干上がり、ザリガニや魚は残った水たまりに集まります。\n\nザリガニの一部は乾燥を避けて巣穴に逃げ込みます。水がなくても湿った巣穴の中で生き延びられるのが、アメリカザリガニの手強いところです。';
		case 10:
			var r = story.a;
			return '地域のみんなで一斉に捕獲し、ザリガニを' + ($elm$core$String$fromInt(r.dg) + ('匹捕まえました。' + (((r.gG > 0) ? ('水を抜く間に、干上がった浅場に取り残されて死んだザリガニ（多くは稚ザリ）も約' + ($elm$core$String$fromInt(r.gG) + '匹いました（応援に数えます）。')) : '') + (((r.ec > 0) ? ('コイ' + ($elm$core$String$fromInt(r.ec) + '匹も回収しました。')) : '') + (((r.iv > 0) ? ('\n\n置いてあった罠' + ($elm$core$String$fromInt(r.iv) + '個は、協力者が引き上げています。池が満水に戻ったら、元の場所に置き直します。')) : '') + ('\n\nしかし、まだおよそ' + ($elm$core$String$fromInt(r.fy) + '匹が巣穴や泥の中に潜んでいます。池干しの間に、干上がった池底や水たまりを網で探しましょう。在来の魚は一時的に保護して、注水後に池へ戻します。')))))));
		case 11:
			return '池底を干して日光に当てると、泥の中で眠っていた水草のタネ（埋土種子）が目を覚まします。かいぼりには水草を復活させる効果もあるのです。';
		case 13:
			return 'アメリカザリガニは、2023年6月1日から「条件付特定外来生物」になりました。捕まえること、家で飼うこと、知り合いに無料でゆずることは、これまでどおり許可なしでできます。しかし、野外に放すこと、売ったり買ったりすること、たくさんの人に配ることは、法律で禁止されています。\n\n釣ったその場で放す「キャッチアンドリリース」は規制の対象ではありませんが、駆除のための釣り大会では持ち帰ります。持ち帰ったザリガニは、最後まで責任をもって飼うか、駆除の取り組みに渡しましょう。別の池や川に放すと、そこでも水草や生きものが食べ尽くされてしまいます。';
		case 12:
			return 'コイはザリガニの稚ザリを食べるので、ザリガニを減らす効果があります。しかしコイ自身も「国内外来種」で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせます。\n\n本当にコイに頼ってよいか、在来生物の変化を見ながら考えてみましょう。';
		case 15:
			return 'ザリガニの多い池は、水が茶色く濁りがちです。ザリガニが底の泥をかき回して巻き上げ、泥を押さえていた水草も食べたり切ったりしてしまうからです。\n\n濁ると水底に光が届かず、水草はますます育ちにくくなります。「水草がない → 濁る → 水草が育たない」という悪循環です。ザリガニを減らしても、水草が戻り始めるまでは、なかなか澄みません。\n\n池の水の色の変化に注目しましょう。';
		case 16:
			return 'ザリガニが活発な暖かい季節なのに、透明度が80cmを超え、池の底が見えるようになってきました。（冬はザリガニが巣穴にこもるので一時的に澄みますが、それとは違います）水草が泥を押さえ、栄養を取り込むので、水はさらに澄み、水草はますます育ちやすくなります。悪循環が「良い循環」に変わったのです。\n\nかいぼりで池底を干すと泥が締まり、その後しばらくは濁りにくくなります。';
		case 14:
			return 'ザリガニの食害が減り、水草が池に戻ってきました。水草はメダカの産卵場所、ゲンゴロウやミズカマキリの足場、稚魚の隠れ家になります。\n\n池の変化を見た地域の人たちが、活動に加わってくれました。';
		case 17:
			return 'ザリガニを減らしたため池では、真っ先にトンボのヤゴが増えることが知られています。トンボは飛んでやってきて卵を産むので、捕食者がいなくなると素早く回復するのです。';
		case 18:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + ('が周辺の池から飛んできました。' + $author$project$Domain$Natives$note(n));
		case 19:
			var n = story.a;
			var _v1 = $author$project$Domain$Natives$mobility(n);
			if (!_v1) {
				return $author$project$Domain$Natives$label(n) + 'がこの池から姿を消しました。魚は自力で他の池から移ってくることができないため、一度いなくなると戻りません。';
			} else {
				return $author$project$Domain$Natives$label(n) + 'がこの池から姿を消しました。環境が良くなれば、周辺から戻ってくるかもしれません。';
			}
		case 20:
			var n = story.a;
			var why = story.b;
			return why + (' 協力者が' + ($elm$core$String$fromInt(n) + '人増え、釣り大会や巣穴掘りの準備が速くなりました。'));
		case 21:
			return '池の中のアメリカザリガニがいなくなりました！\n\n実際の駆除では、捕獲がゼロの状態が何年も続くことを確認して初めて「根絶」と判断します。また、近くの水路や池からの再侵入を防ぐことも大切です。';
		case 22:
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
var $elm$html$Html$p = _VirtualDom_node('p');
var $author$project$Domain$Progress$phaseLabel = function (p) {
	switch (p) {
		case 0:
			return '高密度';
		case 1:
			return '減少中';
		case 2:
			return '低密度';
		default:
			return '根絶';
	}
};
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
				return _Utils_cmp(g.dn, g.d0) > -1;
			},
			goals));
	var stars = function () {
		switch (phase) {
			case 3:
				return 3;
			case 2:
				return (met >= 4) ? 3 : 2;
			case 1:
				return 1;
			default:
				return 0;
		}
	}();
	var message = function () {
		switch (stars) {
			case 3:
				return 'すばらしい！ため池はよみがえりました。';
			case 2:
				return 'ザリガニを低密度に抑えられています。この調子で続けましょう。';
			case 1:
				return 'ザリガニは減ってきましたが、まだ回復には届きません。稚ザリ対策や池干しを組み合わせてみましょう。';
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
						$elm$html$Html$text('5年間の活動お疲れさまでした。' + message)
					])),
				A2(
				$elm$html$Html$p,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text(
						'駆除段階: ' + ($author$project$Domain$Progress$phaseLabel(phase) + (' ／ 回復目標 ' + ($elm$core$String$fromInt(met) + ('/' + ($elm$core$String$fromInt(
							$elm$core$List$length(goals)) + ' 達成'))))))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('hint')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('「続ける」でこのまま遊び続けることもできます。')
					]))
			]));
};
var $elm$html$Html$h2 = _VirtualDom_node('h2');
var $author$project$Domain$Report$icon = function (r) {
	var _v0 = r.cY;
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
			return '🌳';
		case 2:
			return '❄️';
		case 3:
			return '🌸';
		case 4:
			return '🕳️';
		case 5:
			return '🥚';
		case 6:
			return '🦞';
		case 7:
			return '⚖️';
		case 8:
			return '📉';
		case 9:
			return '🚰';
		case 10:
			return '🪣';
		case 11:
			return '🌱';
		case 13:
			return '⚖️';
		case 12:
			return '🐟';
		case 14:
			return '🌿';
		case 15:
			return '🟫';
		case 16:
			return '💧';
		case 17:
			return '🪽';
		case 18:
			return '✨';
		case 19:
			return '🥀';
		case 20:
			return '🙋';
		case 21:
			return '🏆';
		case 22:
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
var $author$project$Domain$Report$isFinal = function (r) {
	return (r.e7 === 6) && (!r.cY);
};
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
var $elm$html$Html$table = _VirtualDom_node('table');
var $elm$html$Html$tbody = _VirtualDom_node('tbody');
var $elm$html$Html$td = _VirtualDom_node('td');
var $elm$html$Html$th = _VirtualDom_node('th');
var $elm$html$Html$thead = _VirtualDom_node('thead');
var $elm$html$Html$tr = _VirtualDom_node('tr');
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
										f(r.gF)),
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
										f(r.aQ)),
									unit))
							]))
					]));
		});
	var caughtLine = 'この' + ($author$project$Domain$Calendar$seasonLabel(r.cY) + ('の捕獲：' + ($elm$core$String$fromInt(r.dg) + ('匹' + ($elm$core$List$isEmpty(r.g0) ? '' : ('（' + (A2(
		$elm$core$String$join,
		'・',
		A2(
			$elm$core$List$map,
			function (_v0) {
				var name = _v0.a;
				var n = _v0.b;
				return name + (' ' + $elm$core$String$fromInt(n));
			},
			r.g0)) + '）')))))));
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
												$elm$html$Html$text(r.gF.g7)
											])),
										A2($elm$html$Html$th, _List_Nil, _List_Nil),
										A2(
										$elm$html$Html$th,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text(r.aQ.g7)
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
									return $.ic;
								}),
								A3(
								row,
								'成体',
								'匹',
								function ($) {
									return $.gX;
								}),
								A3(
								row,
								'稚ザリ',
								'匹',
								function ($) {
									return $.cJ;
								}),
								A3(
								row,
								'水草',
								'%',
								function ($) {
									return $.gj;
								}),
								A3(
								row,
								'透明度',
								'cm',
								function ($) {
									return $.iu;
								}),
								A3(
								row,
								'協力者',
								'人',
								function ($) {
									return $.e2;
								}),
								A3(
								row,
								'罠',
								'個',
								function ($) {
									return $.iv;
								})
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
						$elm$html$Html$text(caughtLine)
					]))
			]));
};
var $author$project$Domain$Trouble$explanation = function (trouble) {
	switch (trouble) {
		case 0:
			return '卵や子を抱えたメスは、巣穴からほとんど出てきません。';
		case 1:
			return '芽生えても、ザリガニに食べられてしまいます。池底の泥には、水草のタネが眠っています。';
		case 2:
			return '水草が育つ季節ですが、芽生えるそばからザリガニに食べられています。';
		case 3:
			return '捕った分を、育って加わる成体が埋めています。';
		case 4:
			return '浅場と、水深40cm〜1mの所の混みぐあいが、同じくらいになりました。';
		case 5:
			return '餌に寄ってきて捕まるのは、おもに大きな個体です。小さな成体も卵を産みます。';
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
			return 'メスが巣穴にこもり、卵や子を抱えていた';
		case 1:
			return '水草が戻らないまま、冬を迎えた';
		case 2:
			return '水草の芽が食べられ、増えなかった';
		case 3:
			return '捕り続けても、成体が減らなかった';
		case 4:
			return '浅場より深い所にも、多く残っている';
		case 5:
			return '残っているのは、小さな成体が多い';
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
var $elm$html$Html$strong = _VirtualDom_node('strong');
var $author$project$Main$reportTroubles = function (r) {
	return $elm$core$List$isEmpty(r.iw) ? _List_Nil : _List_fromArray(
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
					r.iw)))
		]);
};
var $author$project$Domain$Report$title = function (r) {
	return $elm$core$String$fromInt(r.e7) + ('年目 ' + ($author$project$Domain$Calendar$seasonLabel(r.cY) + 'のレポート'));
};
var $author$project$Domain$Story$title = function (story) {
	switch (story.$) {
		case 0:
			return 'ため池にアメリカザリガニが大繁殖！';
		case 1:
			return 'スキルポイントが貯まった';
		case 2:
			return '冬が来た：ザリガニは巣穴へ';
		case 3:
			return '春：ザリガニが動き出す';
		case 4:
			return '繁殖期：メスが巣穴で抱卵中';
		case 5:
			return '稚ザリが巣穴から出てきた';
		case 6:
			return '残っていたメスが稚ザリを放った！';
		case 7:
			return '大きな個体が減ると、稚ザリが増える？';
		case 8:
			return '低密度化を達成！';
		case 9:
			return '池干し（かいぼり）開始';
		case 10:
			return 'かいぼりの成果';
		case 11:
			return '干した池底から水草が芽吹いた';
		case 13:
			return '釣ったザリガニはどうする？';
		case 12:
			return 'コイを放流しました';
		case 14:
			return '水草が戻ってきた';
		case 15:
			return '池の水が濁っている';
		case 16:
			return '水が澄んできた！';
		case 17:
			return 'ヤゴが増えている！';
		case 18:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + 'が飛来した！';
		case 19:
			var n = story.a;
			return $author$project$Domain$Natives$label(n) + 'が池からいなくなった';
		case 20:
			var n = story.a;
			return '協力者が' + ($elm$core$String$fromInt(n) + '人増えました');
		case 21:
			return '根絶達成！';
		case 22:
			return 'この池はよみがえりました！';
		default:
			var r = story.a;
			return $author$project$Domain$Report$title(r);
	}
};
var $author$project$Main$dialogView = function (model) {
	var _v0 = model.ad;
	if (_v0.b) {
		var story = _v0.a;
		var restart = function () {
			switch (story.$) {
				case 23:
					var r = story.a;
					return $author$project$Domain$Report$isFinal(r);
				case 21:
					return true;
				case 22:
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
			if (story.$ === 23) {
				return true;
			} else {
				return false;
			}
		}();
		var _final = function () {
			if (story.$ === 23) {
				var r = story.a;
				return $author$project$Domain$Report$isFinal(r) ? _List_fromArray(
					[
						$author$project$Main$finalEvaluation(model.f)
					]) : _List_Nil;
			} else {
				return _List_Nil;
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
								if (story.$ === 23) {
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
										if (story.$ === 23) {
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
												_Utils_ap(
													_List_fromArray(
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
														]),
													restart ? _List_fromArray(
														[
															A2(
															$elm$html$Html$button,
															_List_fromArray(
																[
																	$elm$html$Html$Attributes$class('secondary-button'),
																	$elm$html$Html$Events$onClick($author$project$Main$Restart)
																]),
															_List_fromArray(
																[
																	$elm$html$Html$text('最初からやり直す')
																]))
														]) : _List_Nil))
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
var $author$project$Main$ChartTab = {$: 2};
var $author$project$Main$EventTab = {$: 3};
var $author$project$Main$LearnSkill = function (a) {
	return {$: 21, a: a};
};
var $author$project$Main$Open = function (a) {
	return {$: 19, a: a};
};
var $author$project$Main$SkillTab = function (a) {
	return {$: 1, a: a};
};
var $elm$virtual_dom$VirtualDom$attribute = F2(
	function (key, value) {
		return A2(
			_VirtualDom_attribute,
			_VirtualDom_noOnOrFormAction(key),
			_VirtualDom_noJavaScriptOrHtmlUri(value));
	});
var $elm$html$Html$Attributes$attribute = $elm$virtual_dom$VirtualDom$attribute;
var $author$project$Main$classColor = function (cl) {
	switch (cl.$) {
		case 0:
			switch (cl.a) {
				case 0:
					var _v1 = cl.a;
					return '#f7c6bd';
				case 1:
					var _v2 = cl.a;
					return '#f0a093';
				default:
					var _v3 = cl.a;
					return '#e07a6b';
			}
		case 1:
			if (!cl.a) {
				if (cl.b === 1) {
					var _v4 = cl.a;
					var _v5 = cl.b;
					return '#bca89e';
				} else {
					var _v6 = cl.a;
					var _v7 = cl.b;
					return '#d9604f';
				}
			} else {
				if (cl.b === 1) {
					var _v8 = cl.a;
					var _v9 = cl.b;
					return '#8d6e63';
				} else {
					var _v10 = cl.a;
					var _v11 = cl.b;
					return '#c62828';
				}
			}
		default:
			if (!cl.a) {
				var _v12 = cl.a;
				return '#9c6bc0';
			} else {
				var _v13 = cl.a;
				return '#6a2c91';
			}
	}
};
var $author$project$Main$shortLabel = function (cl) {
	switch (cl.$) {
		case 0:
			switch (cl.a) {
				case 0:
					var _v1 = cl.a;
					return '小';
				case 1:
					var _v2 = cl.a;
					return '中';
				default:
					var _v3 = cl.a;
					return '大';
			}
		case 1:
			if (!cl.b) {
				var _v4 = cl.b;
				return '活動中';
			} else {
				var _v5 = cl.b;
				return '巣穴';
			}
		default:
			if (!cl.a) {
				var _v6 = cl.a;
				return '卵';
			} else {
				var _v7 = cl.a;
				return '子';
			}
	}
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
		var w = _v0.gQ;
		var h = _v0.fx;
		var label = _v0.ek;
		var tops = $elm$core$List$reverse(
			A3(
				$elm$core$List$foldl,
				F2(
					function (layer, acc) {
						if (acc.b) {
							var prev = acc.a;
							return A2(
								$elm$core$List$cons,
								A3($elm$core$List$map2, $elm$core$Basics$add, prev, layer.e0),
								acc);
						} else {
							return _List_fromArray(
								[layer.e0]);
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
									$elm$svg$Svg$Attributes$fill(layer.dh),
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
									$elm$svg$Svg$Attributes$stroke(layer.dh),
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
var $elm$virtual_dom$VirtualDom$style = _VirtualDom_style;
var $elm$html$Html$Attributes$style = $elm$virtual_dom$VirtualDom$style;
var $author$project$Main$crayfishChart = F4(
	function (caption, height, history, w) {
		var snaps = A2(
			$elm$core$List$map,
			function ($) {
				return $.g;
			},
			$elm$core$List$reverse(history));
		var now = $author$project$Domain$World$crayfishCensus(w);
		var legendItem = function (cl) {
			return A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('legend-item')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('swatch'),
								A2(
								$elm$html$Html$Attributes$style,
								'background',
								$author$project$Main$classColor(cl))
							]),
						_List_Nil),
						$elm$html$Html$text(
						$author$project$Main$shortLabel(cl) + ' '),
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
									A2($author$project$Domain$Crayfish$get, cl, now)))
							]))
					]));
		};
		var legendGroup = function (_v0) {
			var name = _v0.a;
			var classes = _v0.b;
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
								$elm$html$Html$Attributes$class('legend-name')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(name)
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
								$author$project$Main$int(
									$elm$core$List$sum(
										A2(
											$elm$core$List$map,
											function (cl) {
												return A2($author$project$Domain$Crayfish$get, cl, now);
											},
											classes))))
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('legend-items')
							]),
						A2($elm$core$List$map, legendItem, classes))
					]));
		};
		var layers = A2(
			$elm$core$List$map,
			function (cl) {
				return {
					dh: $author$project$Main$classColor(cl),
					e0: A2(
						$elm$core$List$map,
						$author$project$Domain$Crayfish$get(cl),
						snaps)
				};
			},
			$author$project$Domain$Crayfish$allClasses);
		var groups = _List_fromArray(
			[
				_Utils_Tuple2(
				'抱卵メス',
				_List_fromArray(
					[
						$author$project$Domain$Crayfish$Brooding(1),
						$author$project$Domain$Crayfish$Brooding(0)
					])),
				_Utils_Tuple2(
				'大きな成体',
				_List_fromArray(
					[
						A2($author$project$Domain$Crayfish$Adult, 1, 0),
						A2($author$project$Domain$Crayfish$Adult, 1, 1)
					])),
				_Utils_Tuple2(
				'小さな成体',
				_List_fromArray(
					[
						A2($author$project$Domain$Crayfish$Adult, 0, 0),
						A2($author$project$Domain$Crayfish$Adult, 0, 1)
					])),
				_Utils_Tuple2(
				'稚ザリ',
				_List_fromArray(
					[
						$author$project$Domain$Crayfish$Young(2),
						$author$project$Domain$Crayfish$Young(1),
						$author$project$Domain$Crayfish$Young(0)
					]))
			]);
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('crayfish-chart')
				]),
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
							$elm$html$Html$text(caption)
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							A2(
							$elm$html$Html$Attributes$style,
							'height',
							$elm$core$String$fromFloat(height) + 'px')
						]),
					_List_fromArray(
						[
							A2(
							$author$project$View$Charts$stacked,
							{fx: height, ek: 'ザリガニの内訳', gQ: 240},
							A2(
								$elm$core$List$map,
								function (l) {
									return {dh: l.dh, e0: l.e0};
								},
								layers))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('chart-legend')
						]),
					A2($elm$core$List$map, legendGroup, groups))
				]));
	});
var $elm$svg$Svg$circle = $elm$svg$Svg$trustedNode('circle');
var $elm$svg$Svg$Attributes$cx = _VirtualDom_attribute('cx');
var $elm$svg$Svg$Attributes$cy = _VirtualDom_attribute('cy');
var $elm$svg$Svg$Attributes$height = _VirtualDom_attribute('height');
var $elm$svg$Svg$Attributes$r = _VirtualDom_attribute('r');
var $elm$svg$Svg$Attributes$strokeLinecap = _VirtualDom_attribute('stroke-linecap');
var $elm$svg$Svg$Attributes$width = _VirtualDom_attribute('width');
var $author$project$View$Charts$sparkline = F2(
	function (_v0, values) {
		var color = _v0.dh;
		var w = _v0.gQ;
		var h = _v0.fx;
		var label = _v0.ek;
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
	var t = $author$project$Domain$World$crayfishTotals(w);
	var history = $elm$core$List$reverse(w.cI);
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
						{dh: color, fx: 30, ek: label, gQ: 200},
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
					return A2($author$project$Domain$Natives$get, n, s.hS);
				},
				$author$project$Main$int(
					A2($author$project$Domain$Natives$get, n, w.hS)));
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
										$elm$html$Html$text('🦞 ザリガニ（積み上げ）')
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
										$author$project$Main$int(t.it) + '匹')
									]))
							])),
						A4($author$project$Main$crayfishChart, '週ごと・これまでの全期間', 120, w.cI, w)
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
							return s.gj * 100;
						},
						$author$project$Main$int(
							$author$project$Domain$World$plantCover(w) * 100) + '%'),
						A4(
						series,
						'透明度',
						'#4a90b8',
						function ($) {
							return $.iu;
						},
						$author$project$Main$int(
							$author$project$Domain$World$transparency(w)) + 'cm'),
						A4(
						series,
						'コイ',
						'#b26a1e',
						function (s) {
							return s.ec;
						},
						$elm$core$String$fromInt(w.ec))
					]))
			]));
};
var $author$project$Main$ReadStory = function (a) {
	return {$: 18, a: a};
};
var $author$project$Main$logView = function (model) {
	var entry = function (e) {
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('log-entry'),
					$elm$html$Html$Events$onClick(
					$author$project$Main$ReadStory(e.aE))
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
							$elm$html$Html$text(e.g7)
						])),
					$elm$html$Html$text(
					$author$project$Domain$Story$icon(e.aE) + (' ' + $author$project$Domain$Story$title(e.aE)))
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
				A2($elm$core$List$map, entry, model.b3))
			]));
};
var $elm$html$Html$nav = _VirtualDom_node('nav');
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
		fa: A2($author$project$View$PondScene$unitFor, 150, totals.e8),
		ea: A2(
			$author$project$View$PondScene$unitFor,
			60,
			totals.g$ + $author$project$Domain$Crayfish$brooding(
				$author$project$Domain$World$crayfishCensus(world))),
		hI: A2($author$project$View$PondScene$unitFor, 120, totals.cJ)
	};
};
var $author$project$View$PondScene$legend = function (world) {
	var unit = $author$project$View$PondScene$units(world);
	var item = F3(
		function (color, name, n) {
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
						$elm$html$Html$text(
						name + (' = ' + ($elm$core$String$fromInt(n) + '匹')))
					]));
		});
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('units'),
				$elm$html$Html$Attributes$title('池の中の模型1つが、およそ何匹を表しているか')
			]),
		_List_fromArray(
			[
				A3(item, '#c62828', '成体', unit.fa),
				A3(item, '#ff9a78', '稚ザリ', unit.hI),
				A3(item, '#2e1f12', '巣穴', unit.ea)
			]));
};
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
					return '岸の泥や浅場を掘って、巣穴にこもったザリガニを捕まえる。冬ごもりの個体や、巣穴で卵や子を抱えたメスは罠にも網にもほとんど入らないので、最後の数匹を減らすのに役立つ。巣穴（池の絵の黒い点）がある、水深60cm未満の浅い所でしか使えない。手間がかかるので、使うと準備中になる。';
			}
		case 2:
			return '地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。釣ったザリガニは持ち帰る（別の場所に放すことは法律で禁止されている）。';
		case 1:
			if (!method.a) {
				var _v4 = method.a;
				return '餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。中身の回収と餌の入れ替えは、協力者が毎日すませてくれる。置いたらドラッグで動かせる。現実の罠は、餌が日ごとに効かなくなり、いっぱいになるとそれ以上入らないので、こまめな引き上げが欠かせない。';
			} else {
				var _v5 = method.a;
				return '罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、大量に捕れる。現実には、週1回の引き上げで済むのも長所。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。';
			}
		default:
			return '秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。';
	}
};
var $author$project$Main$pct = function (ratio) {
	return $elm$core$String$fromFloat(
		100 * A3($elm$core$Basics$clamp, 0, 1, ratio)) + '%';
};
var $author$project$Main$belongingsPanel = function (w) {
	var hand = $author$project$Domain$World$hand(w);
	var crew = w.ac;
	var isEmpty = function (method) {
		var _v1 = $author$project$Domain$Management$usage(method);
		if (_v1.$ === 1) {
			var charged = _v1.a;
			return !A2($author$project$Domain$Management$chargeOf, charged, crew).aW;
		} else {
			return false;
		}
	};
	var usageView = F2(
		function (method, extra) {
			var _v0 = $author$project$Domain$Management$usage(method);
			if (_v0.$ === 1) {
				var charged = _v0.a;
				var maxStock = $author$project$Domain$Management$chargeSpec(charged).b5;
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
										A2($elm$core$String$repeat, c.aW, '●'),
										A2($elm$core$String$repeat, maxStock - c.aW, '○')))
								])),
							(_Utils_cmp(c.aW, maxStock) < 0) ? A2(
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
											$author$project$Main$pct(c.cb))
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
	var trapChip = (!$author$project$Domain$WaterDict$size(w.iv)) ? $elm$html$Html$text('') : A4(
		chip,
		'🪤',
		'罠 ' + ($elm$core$String$fromInt(
			$author$project$Domain$WaterDict$size(w.iv)) + '個'),
		$author$project$Domain$Management$SetTrap(0),
		(A2($author$project$Domain$World$trapsPlaced, 1, w) > 0) ? ('うち連続 ' + $elm$core$String$fromInt(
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
						'👥 協力者 ' + ($elm$core$String$fromInt(crew.e2) + '人（多いほど、釣り大会や巣穴掘りの準備が速くなる）'))
					])),
				$author$project$View$PondScene$legend(w)
			]));
};
var $author$project$Domain$Pond$cellArea = 6.25;
var $author$project$Main$clarityText = function (cm) {
	return (cm < 30) ? '泥色' : ((cm < 60) ? '濁っている' : ((cm < 100) ? 'やや澄んでいる' : '底まで見える'));
};
var $author$project$Main$phaseClass = function (phase) {
	switch (phase) {
		case 0:
			return 'high';
		case 1:
			return 'declining';
		case 2:
			return 'low';
		default:
			return 'eradicated';
	}
};
var $author$project$Domain$Progress$phaseDescription = function (p) {
	switch (p) {
		case 0:
			return 'ザリガニが池を支配している';
		case 1:
			return '成体が当初の半分以下';
		case 2:
			return '成体が当初の1割以下';
		default:
			return 'ザリガニがいなくなった';
	}
};
var $author$project$Main$conditionPanel = function (w) {
	var temperature = $author$project$Domain$World$waterTemperature(w);
	var rounded = F2(
		function (digits, x) {
			return $elm$core$String$fromFloat(
				$elm$core$Basics$round(
					x * A2($elm$core$Basics$pow, 10, digits)) / A2($elm$core$Basics$pow, 10, digits));
		});
	var phase = $author$project$Domain$World$currentPhase(w);
	var c = w.dg;
	var byMethod = A2(
		$elm$core$List$map,
		function (_v2) {
			var name = _v2.a;
			var n = _v2.b;
			return name + (' ' + $author$project$Main$int(n));
		},
		A2(
			$elm$core$List$filter,
			function (_v1) {
				var n = _v1.b;
				return n >= 0.5;
			},
			_List_fromArray(
				[
					_Utils_Tuple2('手づかみ', c.bZ),
					_Utils_Tuple2('たも網', c.b7),
					_Utils_Tuple2('釣り大会', c.bQ),
					_Utils_Tuple2('罠', c.iv),
					_Utils_Tuple2('巣穴掘り', c.bK),
					_Utils_Tuple2('池干し', c.b0)
				])));
	var adults = $author$project$Domain$World$crayfishTotals(w).gX;
	var density = adults / ($author$project$Domain$Pond$waterTileCount * $author$project$Domain$Pond$cellArea);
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
						'🌊 ' + ($author$project$Domain$Water$label(w.e3) + ('・水は' + $author$project$Main$clarityText(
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
						'🦞 成体は1m²に' + (A2(rounded, 2, density) + ('匹（始めの' + ($elm$core$String$fromInt(
							$elm$core$Basics$round(
								(100 * adults) / A2($elm$core$Basics$max, 1, w.hD))) + '%）'))))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class(
						'phase phase-' + $author$project$Main$phaseClass(phase)),
						$elm$html$Html$Attributes$title(
						$author$project$Domain$Progress$phaseDescription(phase))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'駆除段階: ' + $author$project$Domain$Progress$phaseLabel(phase))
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
						'これまでの捕獲 ' + ($author$project$Main$int(
							$author$project$Domain$World$totalCaught(w)) + '匹')),
						$elm$core$List$isEmpty(byMethod) ? $elm$html$Html$text('') : A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('catch-breakdown')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'（' + (A2($elm$core$String$join, '・', byMethod) + '）'))
							]))
					])),
				function () {
				var _v0 = w.bJ;
				if (!_v0.$) {
					var v = _v0.a;
					return A2(
						$elm$html$Html$div,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('stat'),
								$elm$html$Html$Attributes$title('罠1個1日あたりの捕獲数（CPUE）。実際の駆除でも、密度の目安に使われます')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'罠1個1日あたり ' + (A2(rounded, 1, v) + '匹'))
							]));
				} else {
					return $elm$html$Html$text('');
				}
			}()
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
							_Utils_cmp(g.dn, g.d0) > -1)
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
										(_Utils_cmp(g.dn, g.d0) > -1) ? '✅ ' : '⬜ ',
										g.ek))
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
									$author$project$Main$int(g.dn) + (' / ' + ($author$project$Main$int(g.d0) + g.e_)))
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
									$author$project$Main$pct(g.dn / g.d0))
								]),
							_List_Nil)
						]))
				]));
	};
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
						$elm$html$Html$text('🏁 生態系回復の目標')
					])),
				A2(
				$elm$html$Html$div,
				_List_Nil,
				A2($elm$core$List$map, goalRow, goals)),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('hint')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('すべて達成すると、この池はよみがえります。ザリガニの根絶でもクリア')
					]))
			]));
};
var $author$project$Domain$World$reportSoFar = function (w) {
	return A2($author$project$Domain$World$reportFor, w.g7, w);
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
								$elm$core$List$length(w.cc)) > 0)),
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
			A2($elm$core$List$drop, ago - 1, w.cc));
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
						$author$project$Domain$Report$icon(r) + (' ' + ($elm$core$String$fromInt(r.e7) + ('年目 ' + ($author$project$Domain$Calendar$seasonLabel(r.cY) + '（途中）'))))),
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
var $author$project$Domain$Skill$CageNetwork = 8;
var $author$project$Domain$Skill$all = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6, 9, 7, 10, 8, 11, 12, 13, 14, 15]);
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
var $author$project$Domain$Skill$column = function (skill) {
	switch (skill) {
		case 0:
			return 0.5;
		case 1:
			return 0;
		case 3:
			return 0;
		case 2:
			return 1;
		case 4:
			return 1;
		case 5:
			return 2.5;
		case 6:
			return 2;
		case 7:
			return 2;
		case 8:
			return 2;
		case 9:
			return 3;
		case 10:
			return 3;
		case 11:
			return 4;
		case 12:
			return 4;
		case 13:
			return 4;
		case 14:
			return 5;
		default:
			return 5;
	}
};
var $author$project$Domain$Skill$branch = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.ff;
	});
var $author$project$View$SkillTree$top = function (b) {
	return $elm$core$List$head(
		A2(
			$elm$core$List$filter,
			function (s) {
				return _Utils_eq(
					$author$project$Domain$Skill$branch(s),
					b) && _Utils_eq(
					$author$project$Domain$Skill$parent(s),
					$elm$core$Maybe$Nothing);
			},
			$author$project$Domain$Skill$all));
};
var $author$project$View$SkillTree$branchName = function (b) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class(
				'branch-name ' + $author$project$View$SkillTree$branchClass(b)),
				$author$project$View$SkillTree$across(
				A2(
					$elm$core$Maybe$withDefault,
					0,
					A2(
						$elm$core$Maybe$map,
						$author$project$Domain$Skill$column,
						$author$project$View$SkillTree$top(b))))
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
};
var $author$project$View$SkillTree$branches = _List_fromArray(
	[0, 1, 2, 3]);
var $author$project$Domain$Skill$description = A2(
	$elm$core$Basics$composeR,
	$author$project$Domain$Skill$node,
	function ($) {
		return $.fp;
	});
var $author$project$View$SkillTree$detail = F2(
	function (config, w) {
		var _v0 = config.ie;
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
								$elm$html$Html$text('気になるスキルを押すと、説明が出ます。どの枝から伸ばしてもかまいません。')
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
									]))
							])),
						function () {
						var _v1 = A2($author$project$Domain$World$learnable, skill, w);
						if (!_v1.$) {
							return A2(
								$elm$html$Html$button,
								_List_fromArray(
									[
										$elm$html$Html$Attributes$class('start'),
										$elm$html$Html$Events$onClick(
										config.h_(skill))
									]),
								_List_fromArray(
									[
										$elm$html$Html$text(
										$elm$core$String$fromInt(
											$author$project$Domain$Skill$cost(skill)) + 'ポイントで習得')
									]));
						} else {
							var reason = _v1.a;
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
												return '習得ずみ';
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
var $author$project$Domain$Skill$columns = 6;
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
		A2($elm$core$List$map, $author$project$Domain$Skill$tier, $author$project$Domain$Skill$all)));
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
				case 2:
					return 2;
				default:
					return 3;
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
		var x = $author$project$Domain$Skill$column(skill) + 0.5;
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
					$author$project$Domain$Skill$column(p) + 0.5,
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
		A2($elm$core$List$map, edge, $author$project$Domain$Skill$all));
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
								config.ie,
								$elm$core$Maybe$Just(skill)))
						])),
					$author$project$View$SkillTree$across(
					$author$project$Domain$Skill$column(skill)),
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
					config.h1(skill))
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
		var next = $author$project$Domain$Skill$caughtFor(
			$author$project$Domain$World$pointsEarned(w) + 1);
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
										A2(
											$elm$core$Basics$max,
											1,
											$elm$core$Basics$ceiling(
												next - $author$project$Domain$World$totalCaught(w)))) + '匹'))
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
								A2($elm$core$List$map, $author$project$View$SkillTree$branchName, $author$project$View$SkillTree$branches),
								A2(
									$elm$core$List$map,
									A2($author$project$View$SkillTree$nodeView, config, w),
									$author$project$Domain$Skill$all))))),
					A2($author$project$View$SkillTree$detail, config, w)
				]));
	});
var $author$project$Main$menuView = function (model) {
	var _v0 = model.a8;
	if (!_v0.$) {
		return $elm$html$Html$text('');
	} else {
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
									return A2($author$project$Main$reportTab, ago, model.f);
								case 1:
									var selected = tab.a;
									return A2(
										$author$project$View$SkillTree$view,
										{
											h_: $author$project$Main$LearnSkill,
											h1: A2(
												$elm$core$Basics$composeR,
												$elm$core$Maybe$Just,
												A2(
													$elm$core$Basics$composeR,
													$author$project$Main$SkillTab,
													A2($elm$core$Basics$composeR, $author$project$Main$Menu, $author$project$Main$Open))),
											ie: selected
										},
										model.f);
								case 2:
									return $author$project$Main$chartsPanel(model.f);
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
		case 10:
			var r = story.a;
			return '池干しで' + ($elm$core$String$fromInt(r.dg) + ('匹捕獲。巣穴などに約' + ($elm$core$String$fromInt(r.fy) + '匹が残る')));
		case 6:
			var b = story.a;
			return '残っていたメスが稚ザリを約' + ($elm$core$String$fromInt(b.cJ) + '匹放った');
		case 8:
			return '成体が始めの1割以下に。罠以外の方法も使おう';
		case 1:
			return 'ポイントが貯まった。スキルを選ぼう';
		case 13:
			return '釣ったザリガニを別の場所へ放すのは法律で禁止';
		case 12:
			return 'コイを放流。稚ザリのほか、在来の虫や貝も食べる';
		case 15:
			return '水が濁り、水草が育ちにくい';
		case 4:
			return '繁殖期：メスが巣穴で卵を抱えている';
		default:
			return $author$project$Domain$Story$title(story);
	}
};
var $author$project$Domain$Story$isMinor = function (story) {
	switch (story.$) {
		case 20:
			return true;
		case 9:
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
		return (($author$project$Domain$Calendar$daysElapsed(model.f.g7) - e.a3) < 8) && (!$author$project$Domain$Story$stopsTime(e.aE));
	};
	var item = function (e) {
		return _Utils_Tuple2(
			_Utils_ap(
				$elm$core$String$fromInt(e.a3),
				$author$project$Domain$Story$title(e.aE)),
			A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('pill news'),
						$elm$html$Html$Attributes$title('押すと解説を読めます（読んでいる間は時間が止まります）'),
						$elm$html$Html$Events$onClick(
						$author$project$Main$ReadStory(e.aE))
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text(
								$author$project$Domain$Story$icon(e.aE))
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
								$author$project$Domain$Story$headline(e.aE))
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
				return $.aE;
			},
			$author$project$Domain$Story$isMinor),
		A2($elm$core$List$filter, recent, model.b3));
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
var $author$project$Main$CancelPlacing = {$: 16};
var $author$project$Main$placingView = function (model) {
	return _Utils_eq(
		model.k,
		$elm$core$Maybe$Just($author$project$View$PondScene$CarryNew)) ? A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('placing')
			]),
		_List_fromArray(
			[
				$elm$html$Html$text(
				$author$project$Domain$Shop$icon($author$project$Domain$Shop$Fence) + ' 囲う所を選んでください（明るい浅場）'),
				A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Events$onClick($author$project$Main$CancelPlacing)
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('やめる')
					]))
			])) : $elm$html$Html$text('');
};
var $author$project$Domain$Command$DecideKaibori = function (a) {
	return {$: 7, a: a};
};
var $author$project$Main$Issue = function (a) {
	return {$: 13, a: a};
};
var $author$project$Main$planView = function (model) {
	var _v0 = _Utils_Tuple2(model.f.bt, model.ad);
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
	return {bA: a, d9: b, ei: g, eN: r};
};
var $elm_explorations$linear_algebra$Math$Vector4$vec4 = _MJS_v4;
var $ianmackenzie$elm_3d_scene$Scene3d$Material$toVec4 = function (givenColor) {
	var _v0 = $avh4$elm_color$Color$toRgba(givenColor);
	var red = _v0.eN;
	var green = _v0.ei;
	var blue = _v0.d9;
	var alpha = _v0.bA;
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
var $ianmackenzie$elm_3d_scene$Scene3d$Types$KeepBackFaces = 0;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Entity = $elm$core$Basics$identity;
var $ianmackenzie$elm_3d_scene$Scene3d$Types$OpaqueMeshNode = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$bumpyVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        attribute mediump vec2 uv;\n        attribute highp vec4 tangent;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        vec4 getWorldTangent(vec4 modelTangent, vec4 modelScale, mat4 modelMatrix) {\n            return vec4((modelMatrix * vec4(safeNormalize(modelScale.xyz * modelTangent.xyz), 0.0)).xyz, modelScale.w * modelTangent.w);\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n            interpolatedUv = uv;\n            interpolatedTangent = getWorldTangent(tangent, modelScale, modelMatrix);\n        }\n    ',
	attributes: {normal: 'hV', position: 'h9', tangent: 'gK', uv: 'iy'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
	uniforms: {ambientOcclusionTexture: 'aa', constantAmbientOcclusion: 'ab', constantMaterialColor: 'bG', enabledLights: 'w', lights12: 'cO', lights34: 'dD', lights56: 'dE', lights78: 'dF', materialColorTexture: 'b4', normalMapTexture: 'aj', normalMapType: 'ak', sceneProperties: 'd', viewMatrix: 'e'}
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
	var x = _v0.cq;
	var y = _v0.cr;
	var z = _v0._;
	var w = _v0.gQ;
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
							{aa: ambientOcclusionData, ab: constantAmbientOcclusion, bG: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, w: enabledLights, cO: lights.cO, dD: lights.dD, dE: lights.dE, dF: lights.dF, b4: materialColorData, a: modelMatrix, b: modelScale, aj: normalMapData, ak: normalMapType, c: projectionMatrix, d: sceneProperties, e: viewMatrix});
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
								aa: ambientOcclusionData,
								ab: constantAmbientOcclusion,
								bG: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantMaterialColor),
								w: enabledLights,
								cO: lights.cO,
								dD: lights.dD,
								dE: lights.dE,
								dF: lights.dF,
								b4: dummyTexture,
								a: modelMatrix,
								b: modelScale,
								aj: normalMapData,
								ak: normalMapType,
								c: projectionMatrix,
								d: sceneProperties,
								e: viewMatrix
							});
					}));
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalTexturesFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform mediump sampler2D baseColorTexture;\n        uniform lowp vec4 constantBaseColor;\n        uniform mediump sampler2D roughnessTexture;\n        uniform lowp vec2 constantRoughness;\n        uniform mediump sampler2D metallicTexture;\n        uniform lowp vec2 constantMetallic;\n        uniform mediump sampler2D ambientOcclusionTexture;\n        uniform lowp vec2 constantAmbientOcclusion;\n        uniform mediump sampler2D normalMapTexture;\n        uniform lowp float normalMapType;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const mediump float kMediumpFloatMax = 65504.0;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getFloatValue(sampler2D texture, vec2 uv, vec2 constantValue) {\n            if (constantValue.y == 1.0) {\n                return constantValue.x;\n            } else {\n                vec4 textureColor = texture2D(texture, uv);\n                return dot(textureColor, vec4(0.2126, 0.7152, 0.0722, 0.0));\n            }\n        }\n        \n        vec3 getLocalNormal(sampler2D normalMap, float normalMapType, vec2 uv) {\n            if (normalMapType == 0.0) {\n                return vec3(0.0, 0.0, 1.0);\n            } else {\n                vec3 rgb = texture2D(normalMap, uv).rgb;\n                float x = 2.0 * (rgb.r - 0.5);\n                float y = 2.0 * (rgb.g - 0.5) * normalMapType;\n                float z = 2.0 * (rgb.b - 0.5);\n                return normalize(vec3(x, y, z));\n            }\n        }\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getMappedNormal(vec3 normal, vec4 tangent, vec3 localNormal) {\n            vec3 bitangent = cross(normal, tangent.xyz) * tangent.w;\n            return normalize(localNormal.x * tangent.xyz + localNormal.y * bitangent + localNormal.z * normal);\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        // Adapted from https://google.github.io/filament/Filament.md.html#materialsystem/specularbrdf/normaldistributionfunction(speculard)\n        float specularD(float alpha, float dotNH, vec3 normalDirection, vec3 halfDirection) {\n            vec3 crossNH = cross(normalDirection, halfDirection);\n            float a = dotNH * alpha;\n            float k = alpha / (dot(crossNH, crossNH) + a * a);\n            float d = k * k * (1.0 / kPi);\n            return min(d, kMediumpFloatMax);\n        }\n        \n        float safeQuotient(float numerator, float denominator) {\n            if (denominator == 0.0) {\n                return 0.0;\n            } else {\n                return numerator / denominator;\n            }\n        }\n        \n        float g1(float dotNV, float alphaSquared) {\n            return safeQuotient(2.0 * dotNV, dotNV + sqrt(alphaSquared + (1.0 - alphaSquared) * dotNV * dotNV));\n        }\n        \n        float specularG(float dotNL, float dotNV, float alphaSquared) {\n            return g1(dotNV, alphaSquared) * g1(dotNL, alphaSquared);\n        }\n        \n        vec3 fresnelColor(vec3 specularBaseColor, float dotVH) {\n            vec3 one = vec3(1.0, 1.0, 1.0);\n            float scale = exp2((-5.55473 * dotVH - 6.98316) * dotVH);\n            return specularBaseColor + (one - specularBaseColor) * scale;\n        }\n        \n        vec3 brdf(vec3 normalDirection, vec3 directionToCamera, vec3 directionToLight, float alpha, float dotNV, float dotNL, vec3 specularBaseColor, vec3 normalIlluminance) {\n            vec3 halfDirection = normalize(directionToCamera + directionToLight);\n            float dotVH = positiveDotProduct(directionToCamera, halfDirection);\n            float dotNH = positiveDotProduct(normalDirection, halfDirection);\n            float dotNHSquared = dotNH * dotNH;\n        \n            float d = specularD(alpha, dotNH, normalDirection, halfDirection);\n            float g = specularG(dotNL, dotNV, alpha * alpha);\n            vec3 f = fresnelColor(specularBaseColor, dotVH);\n            return safeQuotient(d * g, 4.0 * dotNL * dotNV) * f;\n        }\n        \n        vec3 sampleFacetNormal(vec3 vH, vec3 vT1, vec3 vT2, float s, float alpha) {\n            float t2 = (1.0 - s);\n            vec3 vNh = t2 * vT2 + sqrt(max(0.0, 1.0 - t2 * t2)) * vH;\n            return normalize(vec3(alpha * vNh.x, alpha * vNh.y, max(0.0, vNh.z)));\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 softLightingSpecularSample(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localViewDirection,\n            vec3 localLightDirection,\n            vec3 localHalfDirection,\n            float alphaSquared,\n            vec3 specularBaseColor\n        ) {\n            vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, localUpDirection, localLightDirection);\n            float dotVH = positiveDotProduct(localViewDirection, localHalfDirection);\n            float dotNL = localLightDirection.z;\n            return luminance * (fresnelColor(specularBaseColor, dotVH) * g1(dotNL, alphaSquared));\n        }\n        \n        vec3 softLighting(\n            vec3 normalDirection,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            vec3 directionToCamera,\n            vec3 viewY,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float alphaSquared = alpha * alpha;\n            vec3 upDirection = xyz_type.xyz;\n            vec3 luminanceAbove = rgb_parameter.rgb;\n            vec3 luminanceBelow = rgb_parameter.a * luminanceAbove;\n            vec3 crossProduct = cross(normalDirection, directionToCamera);\n            float crossMagnitude = length(crossProduct);\n            vec3 xDirection = vec3(0.0, 0.0, 0.0);\n            vec3 yDirection = vec3(0.0, 0.0, 0.0);\n            if (crossMagnitude > 1.0e-6) {\n                yDirection = (1.0 / crossMagnitude) * crossProduct;\n                xDirection = cross(yDirection, normalDirection);\n            } else {\n                vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n                xDirection = normalize(cross(viewY, normalDirection));\n                yDirection = cross(normalDirection, xDirection);\n            }\n            float localViewX = dot(directionToCamera, xDirection);\n            float localViewZ = dot(directionToCamera, normalDirection);\n            vec3 localViewDirection = vec3(localViewX, 0, localViewZ);\n            float localUpX = dot(upDirection, xDirection);\n            float localUpY = dot(upDirection, yDirection);\n            float localUpZ = dot(upDirection, normalDirection);\n            vec3 localUpDirection = vec3(localUpX, localUpY, localUpZ);\n        \n            vec3 vH = normalize(vec3(alpha * localViewX, 0.0, localViewZ));\n            vec3 vT1 = vec3(0.0, 1.0, 0.0);\n            vec3 vT2 = cross(vH, vT1);\n            float s = 0.5 * (1.0 + vH.z);\n        \n            vec3 localHalfDirection = sampleFacetNormal(vH, vT1, vT2, s, alpha);\n            vec3 localLightDirection = vec3(0.0, 0.0, 0.0);\n        \n            localLightDirection = -reflect(localViewDirection, localHalfDirection);\n            vec3 specular = softLightingSpecularSample(luminanceAbove, luminanceBelow, localUpDirection, localViewDirection, localLightDirection, localHalfDirection, alphaSquared, specularBaseColor);\n        \n            localLightDirection = vec3(0.000000, 0.000000, 1.000000);\n            vec3 diffuse = softLightingLuminance(luminanceAbove, luminanceBelow, localUpDirection, localLightDirection) * localLightDirection.z;\n        \n            return specular + diffuse * diffuseBaseColor;\n        }\n        \n        vec3 physicalLight(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            vec3 normalDirection,\n            vec3 directionToCamera,\n            vec3 viewY,\n            float dotNV,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            float ambientOcclusion\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                return softLighting(normalDirection, diffuseBaseColor, specularBaseColor, alpha, directionToCamera, viewY, xyz_type, rgb_parameter) * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(xyz_type, rgb_parameter, surfacePosition, directionToLight, normalIlluminance);\n        \n            float dotNL = positiveDotProduct(normalDirection, directionToLight);\n            vec3 specularColor = brdf(normalDirection, directionToCamera, directionToLight, alpha, dotNV, dotNL, specularBaseColor, normalIlluminance);\n            return (normalIlluminance * dotNL) * ((diffuseBaseColor / kPi) + specularColor);\n        }\n        \n        vec3 physicalLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 baseColor,\n            vec3 directionToCamera,\n            mat4 viewMatrix,\n            float roughness,\n            float metallic,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            float dotNV = positiveDotProduct(surfaceNormal, directionToCamera);\n            float alpha = roughness * roughness;\n            float nonmetallic = 1.0 - metallic;\n            vec3 diffuseBaseColor = nonmetallic * 0.96 * baseColor;\n            vec3 specularBaseColor = nonmetallic * 0.04 * vec3(1.0, 1.0, 1.0) + metallic * baseColor;\n            vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n        \n            vec3 litColor1 = enabledLights[0] == 1.0 ? physicalLight(lights12[0], lights12[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? physicalLight(lights12[2], lights12[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? physicalLight(lights34[0], lights34[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? physicalLight(lights34[2], lights34[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = physicalLight(lights56[0], lights56[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor6 = physicalLight(lights56[2], lights56[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor7 = physicalLight(lights78[0], lights78[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor8 = physicalLight(lights78[2], lights78[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float inverseGamma(float u) {\n            if (u <= 0.04045) {\n                return clamp(u / 12.92, 0.0, 1.0);\n            } else {\n                return clamp(pow((u + 0.055) / 1.055, 2.4), 0.0, 1.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 fromSrgb(vec4 srgbColor) {\n            float invAlpha = inverseAlpha(srgbColor.a);\n            return vec4(\n                inverseGamma(srgbColor.r * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.g * invAlpha) * srgbColor.a,\n                inverseGamma(srgbColor.b * invAlpha) * srgbColor.a,\n                srgbColor.a\n            );\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            float useConstantColor = float(sign(constantBaseColor.a));  // 1.0 for color, 0.0 for texture\n            vec4 baseColor = fromSrgb(texture2D(baseColorTexture, interpolatedUv)) * (1.0 - useConstantColor) + constantBaseColor * useConstantColor;\n        \n            float roughness = getFloatValue(roughnessTexture, interpolatedUv, constantRoughness);\n            float metallic = getFloatValue(metallicTexture, interpolatedUv, constantMetallic);\n            float ambientOcclusion = getFloatValue(ambientOcclusionTexture, interpolatedUv, constantAmbientOcclusion);\n        \n            vec3 localNormal = getLocalNormal(normalMapTexture, normalMapType, interpolatedUv);\n            float normalSign = getNormalSign();\n            vec3 originalNormal = normalize(interpolatedNormal) * normalSign;\n            vec3 normalDirection = getMappedNormal(originalNormal, interpolatedTangent, localNormal);\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = physicalLighting(\n                interpolatedPosition,\n                normalDirection,\n                baseColor.rgb,\n                directionToCamera,\n                viewMatrix,\n                roughness,\n                metallic,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, baseColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusionTexture: 'aa', baseColorTexture: 'bD', constantAmbientOcclusion: 'ab', constantBaseColor: 'bE', constantMetallic: 'bH', constantRoughness: 'bI', enabledLights: 'w', lights12: 'cO', lights34: 'dD', lights56: 'dE', lights78: 'dF', metallicTexture: 'b6', normalMapTexture: 'aj', normalMapType: 'ak', roughnessTexture: 'cf', sceneProperties: 'd', viewMatrix: 'e'}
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
																	{aa: ambientOcclusionData, bD: baseColorData, ab: constantAmbientOcclusion, bE: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, bH: constantMetallic, bI: constantRoughness, w: enabledLights, cO: lights.cO, dD: lights.dD, dE: lights.dE, dF: lights.dF, b6: metallicData, a: modelMatrix, b: modelScale, aj: normalMapData, ak: normalMapType, c: projectionMatrix, cf: roughnessData, d: sceneProperties, e: viewMatrix});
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
																		aa: ambientOcclusionData,
																		bD: dummyTexture,
																		ab: constantAmbientOcclusion,
																		bE: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantBaseColor),
																		bH: constantMetallic,
																		bI: constantRoughness,
																		w: enabledLights,
																		cO: lights.cO,
																		dD: lights.dD,
																		dE: lights.dE,
																		dF: lights.dF,
																		b6: metallicData,
																		a: modelMatrix,
																		b: modelScale,
																		aj: normalMapData,
																		ak: normalMapType,
																		c: projectionMatrix,
																		cf: roughnessData,
																		d: sceneProperties,
																		e: viewMatrix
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
	uniforms: {colorTexture: 'dj'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$unlitVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute mediump vec2 uv;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying mediump vec2 interpolatedUv;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main() {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedUv = uv;\n        }\n    ',
	attributes: {position: 'h9', uv: 'iy'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
						{dj: data, a: modelMatrix, b: modelScale, c: projectionMatrix, d: sceneProperties, e: viewMatrix});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$constantFragment = {
	src: '\n        precision lowp float;\n        \n        uniform lowp vec4 constantColor;\n        \n        void main () {\n            gl_FragColor = constantColor;\n        }\n    ',
	attributes: {},
	uniforms: {constantColor: 'bF'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$plainVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n        }\n    ',
	attributes: {position: 'h9'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
							bF: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							a: modelMatrix,
							b: modelScale,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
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
	uniforms: {constantColor: 'bF', pointRadius: 'dQ', sceneProperties: 'd'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$pointVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform lowp float pointRadius;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            float supersampling = sceneProperties[3][0];\n            gl_PointSize = 2.0 * pointRadius * supersampling + 2.0;\n        }\n    ',
	attributes: {position: 'h9'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', pointRadius: 'dQ', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
							bF: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							a: modelMatrix,
							b: modelScale,
							dQ: radius,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissiveFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump vec4 emissiveColor;\n        uniform highp mat4 sceneProperties;\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main () {\n            gl_FragColor = toSrgb(emissiveColor, sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {emissiveColor: 'bN', sceneProperties: 'd'}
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
							bN: A2(
								$elm_explorations$linear_algebra$Math$Vector4$scale,
								$ianmackenzie$elm_units$Luminance$inNits(backlight),
								color),
							a: modelMatrix,
							b: modelScale,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$emissivePointFragment = {
	src: '\n        precision mediump float;\n        \n        uniform mediump vec4 emissiveColor;\n        uniform lowp float pointRadius;\n        uniform highp mat4 sceneProperties;\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        float pointAlpha(float pointRadius, vec2 pointCoord) {\n            float pointSize = 2.0 * pointRadius;\n            float x = (pointSize + 2.0) * (pointCoord.s - 0.5);\n            float y = (pointSize + 2.0) * (pointCoord.t - 0.5);\n            float r = sqrt(x * x + y * y);\n            float innerRadius = pointRadius;\n            float outerRadius = pointRadius + 1.0;\n            if (r > outerRadius) {\n                return 0.0;\n            } else if (r > innerRadius) {\n                return outerRadius - r;\n            } else {\n                return 1.0;\n            }\n        }\n        \n        void main () {\n            vec4 color = toSrgb(emissiveColor, sceneProperties);\n            float supersampling = sceneProperties[3][0];\n            float alpha = pointAlpha(pointRadius * supersampling, gl_PointCoord);\n            gl_FragColor = color * alpha;\n        }\n    ',
	attributes: {},
	uniforms: {emissiveColor: 'bN', pointRadius: 'dQ', sceneProperties: 'd'}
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
							bN: A2(
								$elm_explorations$linear_algebra$Math$Vector4$scale,
								$ianmackenzie$elm_units$Luminance$inNits(backlight),
								color),
							a: modelMatrix,
							b: modelScale,
							dQ: radius,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$empty = $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyNode;
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$lambertianFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform lowp vec4 materialColor;\n        uniform lowp float ambientOcclusion;\n        uniform highp mat4 viewMatrix;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 lambertianLight(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                vec3 upDirection = xyz_type.xyz;\n                vec3 aboveLuminance = rgb_parameter.rgb;\n                vec3 belowLuminance = rgb_parameter.a * aboveLuminance;\n                vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, upDirection, surfaceNormal);\n                return luminance * materialColor * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(\n                xyz_type,\n                rgb_parameter,\n                surfacePosition,\n                directionToLight,\n                normalIlluminance\n            );\n        \n            float dotNL = positiveDotProduct(directionToLight, surfaceNormal);\n            return (normalIlluminance * dotNL) * (materialColor / kPi);\n        }\n        \n        vec3 lambertianLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 materialColor,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            vec3 litColor1 = enabledLights[0] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[0], lights12[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights12[2], lights12[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[0], lights34[1]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights34[2], lights34[3]) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[0], lights56[1]);\n            vec3 litColor6 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights56[2], lights56[3]);\n            vec3 litColor7 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[0], lights78[1]);\n            vec3 litColor8 = lambertianLight(surfacePosition, surfaceNormal, materialColor, ambientOcclusion, lights78[2], lights78[3]);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            vec3 normalDirection = normalize(interpolatedNormal) * getNormalSign();\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = lambertianLighting(\n                interpolatedPosition,\n                normalDirection,\n                materialColor.rgb,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, materialColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusion: 'bB', enabledLights: 'w', lights12: 'cO', lights34: 'dD', lights56: 'dE', lights78: 'dF', materialColor: 'ev', sceneProperties: 'd', viewMatrix: 'e'}
};
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$uniformVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n        }\n    ',
	attributes: {normal: 'hV', position: 'h9'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
							bB: ambientOcclusion,
							w: enabledLights,
							cO: lights.cO,
							dD: lights.dD,
							dE: lights.dE,
							dF: lights.dF,
							ev: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							a: modelMatrix,
							b: modelScale,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$physicalFragment = {
	src: '\n        precision highp float;\n        \n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 lights12;\n        uniform highp mat4 lights34;\n        uniform highp mat4 lights56;\n        uniform highp mat4 lights78;\n        uniform lowp vec4 enabledLights;\n        uniform lowp vec4 baseColor;\n        uniform lowp float roughness;\n        uniform lowp float metallic;\n        uniform lowp float ambientOcclusion;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        \n        const lowp float kPerspectiveProjection = 0.0;\n        const lowp float kOrthographicProjection = 1.0;\n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        const highp float kPi = 3.14159265359;\n        const mediump float kMediumpFloatMax = 65504.0;\n        const lowp float kDisabledLight = 0.0;\n        const lowp float kSoftLighting = 3.0;\n        \n        float getNormalSign() {\n            return 2.0 * float(gl_FrontFacing) - 1.0;\n        }\n        \n        vec3 getDirectionToCamera(vec3 surfacePosition, mat4 sceneProperties) {\n            float projectionType = sceneProperties[1].w;\n            if (projectionType == kPerspectiveProjection) {\n                vec3 cameraPoint = sceneProperties[1].xyz;\n                return normalize(cameraPoint - surfacePosition);\n            } else if (projectionType == kOrthographicProjection) {\n                return sceneProperties[1].xyz;\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        void getDirectionToLightAndNormalIlluminance(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            out vec3 directionToLight,\n            out vec3 normalIlluminance\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                directionToLight = xyz_type.xyz;\n                normalIlluminance = rgb_parameter.rgb;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                vec3 displacement = lightPosition - surfacePosition;\n                float distance = length(displacement);\n                directionToLight = displacement / distance;\n                normalIlluminance = rgb_parameter.rgb / (4.0 * kPi * distance * distance);\n            }\n        }\n        \n        float positiveDotProduct(vec3 v1, vec3 v2) {\n            return clamp(dot(v1, v2), 0.0, 1.0);\n        }\n        \n        // Adapted from https://google.github.io/filament/Filament.md.html#materialsystem/specularbrdf/normaldistributionfunction(speculard)\n        float specularD(float alpha, float dotNH, vec3 normalDirection, vec3 halfDirection) {\n            vec3 crossNH = cross(normalDirection, halfDirection);\n            float a = dotNH * alpha;\n            float k = alpha / (dot(crossNH, crossNH) + a * a);\n            float d = k * k * (1.0 / kPi);\n            return min(d, kMediumpFloatMax);\n        }\n        \n        float safeQuotient(float numerator, float denominator) {\n            if (denominator == 0.0) {\n                return 0.0;\n            } else {\n                return numerator / denominator;\n            }\n        }\n        \n        float g1(float dotNV, float alphaSquared) {\n            return safeQuotient(2.0 * dotNV, dotNV + sqrt(alphaSquared + (1.0 - alphaSquared) * dotNV * dotNV));\n        }\n        \n        float specularG(float dotNL, float dotNV, float alphaSquared) {\n            return g1(dotNV, alphaSquared) * g1(dotNL, alphaSquared);\n        }\n        \n        vec3 fresnelColor(vec3 specularBaseColor, float dotVH) {\n            vec3 one = vec3(1.0, 1.0, 1.0);\n            float scale = exp2((-5.55473 * dotVH - 6.98316) * dotVH);\n            return specularBaseColor + (one - specularBaseColor) * scale;\n        }\n        \n        vec3 brdf(vec3 normalDirection, vec3 directionToCamera, vec3 directionToLight, float alpha, float dotNV, float dotNL, vec3 specularBaseColor, vec3 normalIlluminance) {\n            vec3 halfDirection = normalize(directionToCamera + directionToLight);\n            float dotVH = positiveDotProduct(directionToCamera, halfDirection);\n            float dotNH = positiveDotProduct(normalDirection, halfDirection);\n            float dotNHSquared = dotNH * dotNH;\n        \n            float d = specularD(alpha, dotNH, normalDirection, halfDirection);\n            float g = specularG(dotNL, dotNV, alpha * alpha);\n            vec3 f = fresnelColor(specularBaseColor, dotVH);\n            return safeQuotient(d * g, 4.0 * dotNL * dotNV) * f;\n        }\n        \n        vec3 sampleFacetNormal(vec3 vH, vec3 vT1, vec3 vT2, float s, float alpha) {\n            float t2 = (1.0 - s);\n            vec3 vNh = t2 * vT2 + sqrt(max(0.0, 1.0 - t2 * t2)) * vH;\n            return normalize(vec3(alpha * vNh.x, alpha * vNh.y, max(0.0, vNh.z)));\n        }\n        \n        vec3 softLightingLuminance(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localLightDirection\n        ) {\n            float sinElevation = dot(localLightDirection, localUpDirection);\n            float t = (sinElevation + 1.0) / 2.0;\n            return aboveLuminance * t + belowLuminance * (1.0 - t);\n        }\n        \n        vec3 softLightingSpecularSample(\n            vec3 aboveLuminance,\n            vec3 belowLuminance,\n            vec3 localUpDirection,\n            vec3 localViewDirection,\n            vec3 localLightDirection,\n            vec3 localHalfDirection,\n            float alphaSquared,\n            vec3 specularBaseColor\n        ) {\n            vec3 luminance = softLightingLuminance(aboveLuminance, belowLuminance, localUpDirection, localLightDirection);\n            float dotVH = positiveDotProduct(localViewDirection, localHalfDirection);\n            float dotNL = localLightDirection.z;\n            return luminance * (fresnelColor(specularBaseColor, dotVH) * g1(dotNL, alphaSquared));\n        }\n        \n        vec3 softLighting(\n            vec3 normalDirection,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            vec3 directionToCamera,\n            vec3 viewY,\n            vec4 xyz_type,\n            vec4 rgb_parameter\n        ) {\n            float alphaSquared = alpha * alpha;\n            vec3 upDirection = xyz_type.xyz;\n            vec3 luminanceAbove = rgb_parameter.rgb;\n            vec3 luminanceBelow = rgb_parameter.a * luminanceAbove;\n            vec3 crossProduct = cross(normalDirection, directionToCamera);\n            float crossMagnitude = length(crossProduct);\n            vec3 xDirection = vec3(0.0, 0.0, 0.0);\n            vec3 yDirection = vec3(0.0, 0.0, 0.0);\n            if (crossMagnitude > 1.0e-6) {\n                yDirection = (1.0 / crossMagnitude) * crossProduct;\n                xDirection = cross(yDirection, normalDirection);\n            } else {\n                vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n                xDirection = normalize(cross(viewY, normalDirection));\n                yDirection = cross(normalDirection, xDirection);\n            }\n            float localViewX = dot(directionToCamera, xDirection);\n            float localViewZ = dot(directionToCamera, normalDirection);\n            vec3 localViewDirection = vec3(localViewX, 0, localViewZ);\n            float localUpX = dot(upDirection, xDirection);\n            float localUpY = dot(upDirection, yDirection);\n            float localUpZ = dot(upDirection, normalDirection);\n            vec3 localUpDirection = vec3(localUpX, localUpY, localUpZ);\n        \n            vec3 vH = normalize(vec3(alpha * localViewX, 0.0, localViewZ));\n            vec3 vT1 = vec3(0.0, 1.0, 0.0);\n            vec3 vT2 = cross(vH, vT1);\n            float s = 0.5 * (1.0 + vH.z);\n        \n            vec3 localHalfDirection = sampleFacetNormal(vH, vT1, vT2, s, alpha);\n            vec3 localLightDirection = vec3(0.0, 0.0, 0.0);\n        \n            localLightDirection = -reflect(localViewDirection, localHalfDirection);\n            vec3 specular = softLightingSpecularSample(luminanceAbove, luminanceBelow, localUpDirection, localViewDirection, localLightDirection, localHalfDirection, alphaSquared, specularBaseColor);\n        \n            localLightDirection = vec3(0.000000, 0.000000, 1.000000);\n            vec3 diffuse = softLightingLuminance(luminanceAbove, luminanceBelow, localUpDirection, localLightDirection) * localLightDirection.z;\n        \n            return specular + diffuse * diffuseBaseColor;\n        }\n        \n        vec3 physicalLight(\n            vec4 xyz_type,\n            vec4 rgb_parameter,\n            vec3 surfacePosition,\n            vec3 normalDirection,\n            vec3 directionToCamera,\n            vec3 viewY,\n            float dotNV,\n            vec3 diffuseBaseColor,\n            vec3 specularBaseColor,\n            float alpha,\n            float ambientOcclusion\n        ) {\n            float lightType = xyz_type.w;\n            if (lightType == kDisabledLight) {\n                return vec3(0.0, 0.0, 0.0);\n            } else if (lightType == kSoftLighting) {\n                return softLighting(normalDirection, diffuseBaseColor, specularBaseColor, alpha, directionToCamera, viewY, xyz_type, rgb_parameter) * ambientOcclusion;\n            }\n        \n            vec3 directionToLight = vec3(0.0, 0.0, 0.0);\n            vec3 normalIlluminance = vec3(0.0, 0.0, 0.0);\n            getDirectionToLightAndNormalIlluminance(xyz_type, rgb_parameter, surfacePosition, directionToLight, normalIlluminance);\n        \n            float dotNL = positiveDotProduct(normalDirection, directionToLight);\n            vec3 specularColor = brdf(normalDirection, directionToCamera, directionToLight, alpha, dotNV, dotNL, specularBaseColor, normalIlluminance);\n            return (normalIlluminance * dotNL) * ((diffuseBaseColor / kPi) + specularColor);\n        }\n        \n        vec3 physicalLighting(\n            vec3 surfacePosition,\n            vec3 surfaceNormal,\n            vec3 baseColor,\n            vec3 directionToCamera,\n            mat4 viewMatrix,\n            float roughness,\n            float metallic,\n            float ambientOcclusion,\n            mat4 lights12,\n            mat4 lights34,\n            mat4 lights56,\n            mat4 lights78,\n            vec4 enabledLights\n        ) {\n            float dotNV = positiveDotProduct(surfaceNormal, directionToCamera);\n            float alpha = roughness * roughness;\n            float nonmetallic = 1.0 - metallic;\n            vec3 diffuseBaseColor = nonmetallic * 0.96 * baseColor;\n            vec3 specularBaseColor = nonmetallic * 0.04 * vec3(1.0, 1.0, 1.0) + metallic * baseColor;\n            vec3 viewY = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);\n        \n            vec3 litColor1 = enabledLights[0] == 1.0 ? physicalLight(lights12[0], lights12[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor2 = enabledLights[1] == 1.0 ? physicalLight(lights12[2], lights12[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor3 = enabledLights[2] == 1.0 ? physicalLight(lights34[0], lights34[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor4 = enabledLights[3] == 1.0 ? physicalLight(lights34[2], lights34[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion) : vec3(0.0, 0.0, 0.0);\n            vec3 litColor5 = physicalLight(lights56[0], lights56[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor6 = physicalLight(lights56[2], lights56[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor7 = physicalLight(lights78[0], lights78[1], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            vec3 litColor8 = physicalLight(lights78[2], lights78[3], surfacePosition, surfaceNormal, directionToCamera, viewY, dotNV, diffuseBaseColor, specularBaseColor, alpha, ambientOcclusion);\n            return litColor1 + litColor2 + litColor3 + litColor4 + litColor5 + litColor6 + litColor7 + litColor8;\n        }\n        \n        float gammaCorrect(float u) {\n            if (u <= 0.0031308) {\n                return 12.92 * u;\n            } else {\n                return 1.055 * pow(u, 1.0 / 2.4) - 0.055;\n            }\n        }\n        \n        vec3 gammaCorrectedColor(vec3 color) {\n            float red = gammaCorrect(color.r);\n            float green = gammaCorrect(color.g);\n            float blue = gammaCorrect(color.b);\n            return vec3(red, green, blue);\n        }\n        \n        vec3 reinhardLuminanceToneMap(vec3 color) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scale = 1.0 / (1.0 + luminance);\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 reinhardPerChannelToneMap(vec3 color) {\n            return gammaCorrectedColor(color / (color + 1.0));\n        }\n        \n        float extendedReinhardToneMap(float x, float xMax) {\n            return x * (1.0 + (x / (xMax * xMax))) / (1.0 + x);\n        }\n        \n        vec3 extendedReinhardLuminanceToneMap(vec3 color, float overexposureLimit) {\n            float luminance = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;\n            float scaledLuminance = extendedReinhardToneMap(luminance, overexposureLimit);\n            float scale = scaledLuminance / luminance;\n            return gammaCorrectedColor(color * scale);\n        }\n        \n        vec3 extendedReinhardPerChannelToneMap(vec3 color, float overexposureLimit) {\n            float red = extendedReinhardToneMap(color.r, overexposureLimit);\n            float green = extendedReinhardToneMap(color.g, overexposureLimit);\n            float blue = extendedReinhardToneMap(color.b, overexposureLimit);\n            return gammaCorrectedColor(vec3(red, green, blue));\n        }\n        \n        vec3 hableFilmicHelper(vec3 color) {\n            float a = 0.15;\n            float b = 0.5;\n            float c = 0.1;\n            float d = 0.2;\n            float e = 0.02;\n            float f = 0.3;\n            return (color * (a * color + c * b) + d * e) / (color * (a * color + b) + d * f) - e / f;\n        }\n        \n        vec3 hableFilmicToneMap(vec3 color) {\n            float exposureBias = 2.0;\n            vec3 unscaled = hableFilmicHelper(exposureBias * color);\n            vec3 scale = 1.0 / hableFilmicHelper(vec3(11.2));\n            return gammaCorrectedColor(scale * unscaled);\n        }\n        \n        vec3 toneMap(vec3 color, float toneMapType, float toneMapParam) {\n            if (toneMapType == 0.0) {\n                return gammaCorrectedColor(color);\n            } else if (toneMapType == 1.0) {\n                return reinhardLuminanceToneMap(color);\n            } else if (toneMapType == 2.0) {\n                return reinhardPerChannelToneMap(color);\n            } else if (toneMapType == 3.0) {\n                return extendedReinhardLuminanceToneMap(color, toneMapParam);\n            } else if (toneMapType == 4.0) {\n                return extendedReinhardPerChannelToneMap(color, toneMapParam);\n            } else if (toneMapType == 5.0) {\n                return hableFilmicToneMap(color);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        float inverseAlpha(float value) {\n            // the value used for alpha cannot be less than zero\n            float signValue = float(sign(value));\n            return signValue / (value + (signValue - 1.0));\n        }\n        \n        vec4 toSrgb(vec4 linearColor, mat4 sceneProperties) {\n            vec3 referenceWhite = sceneProperties[2].rgb;\n            // linearColor has premultiplied alpha, but tone mapping works on\n            // non-premultiplied linear RGB so we need to temporarily \'undo\' the\n            // premultiplication before applying tone mapping\n            float invAlpha = inverseAlpha(linearColor.a);\n            float unitR = (linearColor.r * invAlpha) / referenceWhite.r;\n            float unitG = (linearColor.g * invAlpha) / referenceWhite.g;\n            float unitB = (linearColor.b * invAlpha) / referenceWhite.b;\n            float toneMapType = sceneProperties[3][2];\n            float toneMapParam = sceneProperties[3][3];\n            // Apply tone mapping\n            vec3 toneMapped = toneMap(vec3(unitR, unitG, unitB), toneMapType, toneMapParam);\n            // Re-apply premultiplied alpha after tone mapping\n            return vec4(toneMapped * linearColor.a, linearColor.a);\n        }\n        \n        void main() {\n            vec3 normalDirection = normalize(interpolatedNormal) * getNormalSign();\n            vec3 directionToCamera = getDirectionToCamera(interpolatedPosition, sceneProperties);\n        \n            vec3 linearColor = physicalLighting(\n                interpolatedPosition,\n                normalDirection,\n                baseColor.rgb,\n                directionToCamera,\n                viewMatrix,\n                roughness,\n                metallic,\n                ambientOcclusion,\n                lights12,\n                lights34,\n                lights56,\n                lights78,\n                enabledLights\n            );\n        \n            gl_FragColor = toSrgb(vec4(linearColor, baseColor.a), sceneProperties);\n        }\n    ',
	attributes: {},
	uniforms: {ambientOcclusion: 'bB', baseColor: 'd8', enabledLights: 'w', lights12: 'cO', lights34: 'dD', lights56: 'dE', lights78: 'dF', metallic: 'ex', roughness: 'eR', sceneProperties: 'd', viewMatrix: 'e'}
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
							bB: ambientOcclusion,
							d8: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(color),
							w: enabledLights,
							cO: lights.cO,
							dD: lights.dD,
							dE: lights.dE,
							dF: lights.dF,
							ex: metallic,
							a: modelMatrix,
							b: modelScale,
							c: projectionMatrix,
							eR: roughness,
							d: sceneProperties,
							e: viewMatrix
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
var $elm_explorations$linear_algebra$Math$Vector2$vec2 = _MJS_v2;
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
			var data = texture.a.y;
			return _Utils_Tuple2(data, $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec2);
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple = F2(
	function (fallbackData, channel) {
		if (!channel.$) {
			return _Utils_Tuple2(fallbackData, 0.0);
		} else {
			var data = channel.a.y;
			var format = channel.a.hq;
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
			var data = _v0.a.a.y;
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
					var data = _v0.c.a.y;
					return A3(
						$ianmackenzie$elm_3d_scene$Scene3d$Entity$TexturedLambertianMaterial,
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$UseColor, materialColor, data),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$floatTuple, data, ambientOcclusionTexture),
						A2($ianmackenzie$elm_3d_scene$Scene3d$Entity$normalMapTuple, data, normalMapTexture));
				}
			} else {
				var materialColor = _v0.a.a;
				var data = _v0.b.a.y;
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
			var data = _v0.a.a.y;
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
							var data = _v0.e.a.y;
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
						var data = _v0.d.a.y;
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
					var data = _v0.c.a.y;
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
				var data = _v0.b.a.y;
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
	uniforms: {backlight: 'd5', colorTexture: 'dj', sceneProperties: 'd'}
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
							dj: colorData,
							a: modelMatrix,
							b: modelScale,
							c: projectionMatrix,
							d: sceneProperties,
							e: viewMatrix
						});
				}));
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$texturedVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        attribute mediump vec2 uv;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        \n        varying highp vec3 interpolatedPosition;\n        varying highp vec3 interpolatedNormal;\n        varying mediump vec2 interpolatedUv;\n        varying highp vec4 interpolatedTangent;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        void main () {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            gl_Position = projectionMatrix * (viewMatrix * worldPosition);\n            interpolatedPosition = worldPosition.xyz;\n            interpolatedNormal = getWorldNormal(normal, modelScale, modelMatrix);\n            interpolatedUv = uv;\n            interpolatedTangent = vec4(0.0, 0.0, 0.0, 0.0);\n        }\n    ',
	attributes: {normal: 'hV', position: 'h9', uv: 'iy'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', viewMatrix: 'e'}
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
							{aa: ambientOcclusionData, ab: constantAmbientOcclusion, bG: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4, w: enabledLights, cO: lights.cO, dD: lights.dD, dE: lights.dE, dF: lights.dF, b4: materialColorData, a: modelMatrix, b: modelScale, aj: materialColorData, ak: 0.0, c: projectionMatrix, d: sceneProperties, e: viewMatrix});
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
								aa: ambientOcclusionData,
								ab: constantAmbientOcclusion,
								bG: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantMaterialColor),
								w: enabledLights,
								cO: lights.cO,
								dD: lights.dD,
								dE: lights.dE,
								dF: lights.dF,
								b4: dummyTexture,
								a: modelMatrix,
								b: modelScale,
								aj: dummyTexture,
								ak: 0.0,
								c: projectionMatrix,
								d: sceneProperties,
								e: viewMatrix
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
								aa: baseColorData,
								bD: baseColorData,
								ab: $ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat(1),
								bE: $ianmackenzie$elm_3d_scene$Scene3d$Entity$zeroVec4,
								bH: constantMetallic,
								bI: constantRoughness,
								w: enabledLights,
								cO: lights.cO,
								dD: lights.dD,
								dE: lights.dE,
								dF: lights.dF,
								b6: metallicData,
								a: modelMatrix,
								b: modelScale,
								aj: baseColorData,
								ak: 0.0,
								c: projectionMatrix,
								cf: roughnessData,
								d: sceneProperties,
								e: viewMatrix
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
								aa: dummyTexture,
								bD: dummyTexture,
								ab: $ianmackenzie$elm_3d_scene$Scene3d$Entity$enabledFloat(1),
								bE: $ianmackenzie$elm_3d_scene$Scene3d$Entity$premultiplyColor(constantBaseColor),
								bH: constantMetallic,
								bI: constantRoughness,
								w: enabledLights,
								cO: lights.cO,
								dD: lights.dD,
								dE: lights.dE,
								dF: lights.dF,
								b6: metallicData,
								a: modelMatrix,
								b: modelScale,
								aj: dummyTexture,
								ak: 0.0,
								c: projectionMatrix,
								cf: roughnessData,
								d: sceneProperties,
								e: viewMatrix
							});
					}));
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$centerPoint = function (boundingBox) {
	var _v0 = boundingBox;
	var b = _v0;
	var x1 = b.f4;
	var x2 = b.f1;
	var y1 = b.f5;
	var y2 = b.f2;
	var z1 = b.f6;
	var z2 = b.f3;
	return {cq: x1 + (0.5 * (x2 - x1)), cr: y1 + (0.5 * (y2 - y1)), _: z1 + (0.5 * (z2 - z1))};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$toBounds = function (boundingBox) {
	var _v0 = $ianmackenzie$elm_geometry$BoundingBox3d$dimensions(boundingBox);
	var xDimension = _v0.a;
	var yDimension = _v0.b;
	var zDimension = _v0.c;
	return {
		g2: $ianmackenzie$elm_geometry$Point3d$unwrap(
			$ianmackenzie$elm_geometry$BoundingBox3d$centerPoint(boundingBox)),
		hu: xDimension / 2,
		hv: yDimension / 2,
		hw: zDimension / 2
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
					var data = givenMaterial.b.a.y;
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
					var data = givenMaterial.b.a.y;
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
var $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyMesh = {$: 0};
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
				var $temp$currentMinX = A2($elm$core$Basics$min, b.f4, currentMinX),
					$temp$currentMaxX = A2($elm$core$Basics$max, b.f1, currentMaxX),
					$temp$currentMinY = A2($elm$core$Basics$min, b.f5, currentMinY),
					$temp$currentMaxY = A2($elm$core$Basics$max, b.f2, currentMaxY),
					$temp$currentMinZ = A2($elm$core$Basics$min, b.f6, currentMinZ),
					$temp$currentMaxZ = A2($elm$core$Basics$max, b.f3, currentMaxZ),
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
				return {f1: currentMaxX, f2: currentMaxY, f3: currentMaxZ, f4: currentMinX, f5: currentMinY, f6: currentMinZ};
			}
		}
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$aggregateOf = F3(
	function (getBoundingBox, first, rest) {
		var _v0 = getBoundingBox(first);
		var b1 = _v0;
		return A8($ianmackenzie$elm_geometry$BoundingBox3d$aggregateOfHelp, b1.f4, b1.f1, b1.f5, b1.f2, b1.f6, b1.f3, getBoundingBox, rest);
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$fromExtrema = function (given) {
	var _v0 = given.f3;
	var z2 = _v0;
	var _v1 = given.f6;
	var z1 = _v1;
	var _v2 = given.f2;
	var y2 = _v2;
	var _v3 = given.f5;
	var y1 = _v3;
	var _v4 = given.f1;
	var x2 = _v4;
	var _v5 = given.f4;
	var x1 = _v5;
	return {
		f1: A2($elm$core$Basics$max, x1, x2),
		f2: A2($elm$core$Basics$max, y1, y2),
		f3: A2($elm$core$Basics$max, z1, z2),
		f4: A2($elm$core$Basics$min, x1, x2),
		f5: A2($elm$core$Basics$min, y1, y2),
		f6: A2($elm$core$Basics$min, z1, z2)
	};
};
var $ianmackenzie$elm_units$Quantity$min = F2(
	function (_v0, _v1) {
		var x = _v0;
		var y = _v1;
		return A2($elm$core$Basics$min, x, y);
	});
var $ianmackenzie$elm_geometry$Triangle3d$vertices = function (_v0) {
	var triangleVertices = _v0;
	return triangleVertices;
};
var $ianmackenzie$elm_geometry$Point3d$xCoordinate = function (_v0) {
	var p = _v0;
	return p.cq;
};
var $ianmackenzie$elm_geometry$Point3d$yCoordinate = function (_v0) {
	var p = _v0;
	return p.cr;
};
var $ianmackenzie$elm_geometry$Point3d$zCoordinate = function (_v0) {
	var p = _v0;
	return p._;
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
			f1: A2(
				$ianmackenzie$elm_units$Quantity$max,
				x1,
				A2($ianmackenzie$elm_units$Quantity$max, x2, x3)),
			f2: A2(
				$ianmackenzie$elm_units$Quantity$max,
				y1,
				A2($ianmackenzie$elm_units$Quantity$max, y2, y3)),
			f3: A2(
				$ianmackenzie$elm_units$Quantity$max,
				z1,
				A2($ianmackenzie$elm_units$Quantity$max, z2, z3)),
			f4: A2(
				$ianmackenzie$elm_units$Quantity$min,
				x1,
				A2($ianmackenzie$elm_units$Quantity$min, x2, x3)),
			f5: A2(
				$ianmackenzie$elm_units$Quantity$min,
				y1,
				A2($ianmackenzie$elm_units$Quantity$min, y2, y3)),
			f6: A2(
				$ianmackenzie$elm_units$Quantity$min,
				z1,
				A2($ianmackenzie$elm_units$Quantity$min, z2, z3))
		});
};
var $elm_explorations$linear_algebra$Math$Vector3$fromRecord = _MJS_v3fromRecord;
var $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3 = function (point) {
	return $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
		$ianmackenzie$elm_geometry$Point3d$unwrap(point));
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$plainVertex = function (point) {
	return {
		h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(point)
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
var $elm_explorations$webgl$WebGL$Mesh3 = F2(
	function (a, b) {
		return {$: 2, a: a, b: b};
	});
var $elm_explorations$webgl$WebGL$triangles = $elm_explorations$webgl$WebGL$Mesh3(
	{fq: 3, fC: 0, f9: 4});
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
	var far = A3($ianmackenzie$elm_geometry$Point3d$xyz, b.f1, b.f2, b.f3);
	return A2(
		$ianmackenzie$elm_3d_scene$Scene3d$mesh,
		$ianmackenzie$elm_3d_scene$Scene3d$Material$color($avh4$elm_color$Color$black),
		$ianmackenzie$elm_3d_scene$Scene3d$Mesh$triangles(
			_List_fromArray(
				[
					A3(
					$ianmackenzie$elm_geometry$Triangle3d$from,
					A3($ianmackenzie$elm_geometry$Point3d$xyz, b.f4, b.f5, b.f6),
					far,
					far)
				])));
}();
var $elm_explorations$webgl$WebGL$Internal$ClearColor = F4(
	function (a, b, c, d) {
		return {$: 4, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$webgl$WebGL$clearColor = $elm_explorations$webgl$WebGL$Internal$ClearColor;
var $author$project$View$Scene$Models$both = function (part) {
	return _Utils_ap(
		part(1),
		part(-1));
};
var $author$project$View$Scene$Palette$columns = 64;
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
var $elm$core$List$map4 = _List_map4;
var $author$project$View$Scene$Shape$solid = function (_v0) {
	var a = _v0.a;
	var b = _v0.b;
	var c = _v0.c;
	var same = F2(
		function (p, q) {
			return (($elm$core$Basics$abs(p.cq - q.cq) + $elm$core$Basics$abs(p.cr - q.cr)) + $elm$core$Basics$abs(p._ - q._)) < 1.0e-6;
		});
	return !(A2(same, a, b) || (A2(same, b, c) || A2(same, a, c)));
};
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
							aw: ($elm$core$Basics$sin(a) * dz) / len,
							ax: (-dr) / len,
							c4: u,
							c6: shade,
							cq: r * $elm$core$Basics$cos(a),
							cr: r * $elm$core$Basics$sin(a),
							_: z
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
var $author$project$View$Scene$Shape$stretch = F3(
	function (sx, sy, sz) {
		return $author$project$View$Scene$Shape$mapVertices(
			function (p) {
				var _v0 = _Utils_Tuple3(p.V / sx, p.aw / sy, p.ax / sz);
				var nx = _v0.a;
				var ny = _v0.b;
				var nz = _v0.c;
				var len = A2(
					$elm$core$Basics$max,
					1.0e-6,
					$elm$core$Basics$sqrt(((nx * nx) + (ny * ny)) + (nz * nz)));
				return _Utils_update(
					p,
					{V: nx / len, aw: ny / len, ax: nz / len, cq: p.cq * sx, cr: p.cr * sy, _: p._ * sz});
			});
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
var $author$project$View$Scene$Shape$grow = function (s) {
	return A3($author$project$View$Scene$Shape$stretch, s, s, s);
};
var $author$project$View$Scene$Shape$move = F3(
	function (dx, dy, dz) {
		return $author$project$View$Scene$Shape$mapVertices(
			function (p) {
				return _Utils_update(
					p,
					{cq: p.cq + dx, cr: p.cr + dy, _: p._ + dz});
			});
	});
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
				{V: (p.V * c) - (p.aw * s), aw: (p.V * s) + (p.aw * c), cq: (p.cq * c) - (p.cr * s), cr: (p.cq * s) + (p.cr * c)});
		});
};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$MeshWithNormalsAndUvs = F4(
	function (a, b, c, d) {
		return {$: 6, a: a, b: b, c: c, d: d};
	});
var $ianmackenzie$elm_geometry$Vector3d$unwrap = function (_v0) {
	var givenComponents = _v0;
	return givenComponents;
};
var $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Vector3d$toVec3 = function (vector) {
	return $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
		$ianmackenzie$elm_geometry$Vector3d$unwrap(vector));
};
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$collectSmoothTextured = F2(
	function (_v0, accumulated) {
		var position = _v0.h9;
		var normal = _v0.hV;
		var uv = _v0.iy;
		var _v1 = uv;
		var u = _v1.a;
		var v = _v1.b;
		return A2(
			$elm$core$List$cons,
			{
				hV: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Vector3d$toVec3(normal),
				h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(position),
				iy: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, u, v)
			},
			accumulated);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$faceIndices = function (_v0) {
	var mesh = _v0;
	return mesh.L;
};
var $elm_explorations$webgl$WebGL$MeshIndexed3 = F3(
	function (a, b, c) {
		return {$: 3, a: a, b: b, c: c};
	});
var $elm_explorations$webgl$WebGL$indexedTriangles = $elm_explorations$webgl$WebGL$MeshIndexed3(
	{fq: 1, fC: 3, f9: 4});
var $elm_explorations$linear_algebra$Math$Vector3$getZ = _MJS_v3getZ;
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBoundsHelp = F7(
	function (minX, maxX, minY, maxY, minZ, maxZ, remaining) {
		vertexBoundsHelp:
		while (true) {
			if (remaining.b) {
				var next = remaining.a;
				var rest = remaining.b;
				var z = $elm_explorations$linear_algebra$Math$Vector3$getZ(next.h9);
				var y = $elm_explorations$linear_algebra$Math$Vector3$getY(next.h9);
				var x = $elm_explorations$linear_algebra$Math$Vector3$getX(next.h9);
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
					{f1: maxX, f2: maxY, f3: maxZ, f4: minX, f5: minY, f6: minZ});
			}
		}
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBounds = F2(
	function (first, rest) {
		var z = $elm_explorations$linear_algebra$Math$Vector3$getZ(first.h9);
		var y = $elm_explorations$linear_algebra$Math$Vector3$getY(first.h9);
		var x = $elm_explorations$linear_algebra$Math$Vector3$getX(first.h9);
		return A7($ianmackenzie$elm_3d_scene$Scene3d$Mesh$vertexBoundsHelp, x, x, y, y, z, z, rest);
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$vertices = function (_v0) {
	var mesh = _v0;
	return mesh.a$;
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
		L: A2(
			$elm$core$List$map,
			function (i) {
				return _Utils_Tuple3(3 * i, (3 * i) + 1, (3 * i) + 2);
			},
			A2(
				$elm$core$List$range,
				0,
				$elm$core$List$length(faceVertices_) - 1)),
		a$: $elm$core$Array$fromList(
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
var $ianmackenzie$elm_geometry$Vector3d$unitless = F3(
	function (x, y, z) {
		return {cq: x, cr: y, _: z};
	});
var $author$project$View$Scene$Shape$mesh = function (shape) {
	var vertex = function (p) {
		return {
			hV: A3($ianmackenzie$elm_geometry$Vector3d$unitless, p.V, p.aw, p.ax),
			h9: A3($ianmackenzie$elm_geometry$Point3d$meters, p.cq, p.cr, p._),
			iy: _Utils_Tuple2(p.c4, p.c6)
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
		fe: $author$project$View$Scene$Shape$mesh(
			$elm$core$List$concat(parts)),
		$8: $elm$core$Maybe$Nothing
	};
};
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
				{V: (p.V * c) + (p.ax * s), ax: (p.ax * c) - (p.V * s), cq: (p.cq * c) + (p._ * s), _: (p._ * c) - (p.cq * s)});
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
		var ref = _v0.eO;
		var mask = _v0.eu;
		var writeMask = _v0.e6;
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
				expandTest(options.c$),
				A2(
					$elm$core$Basics$composeR,
					expandOp(options.cE),
					A2(
						$elm$core$Basics$composeR,
						expandOp(options.c7),
						expandOp(options.c8))));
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
	{eu: 0, eO: 0, e6: 15},
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$decrement},
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$increment});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$rightHandedStencilTest = A3(
	$elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate,
	{eu: 0, eO: 0, e6: 15},
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$increment},
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$decrement});
var $ianmackenzie$elm_3d_scene$Scene3d$Entity$shadowSettings = F2(
	function (isRightHanded, settings) {
		return isRightHanded ? A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$rightHandedStencilTest, settings) : A2($elm$core$List$cons, $ianmackenzie$elm_3d_scene$Scene3d$Entity$leftHandedStencilTest, settings);
	});
var $ianmackenzie$elm_3d_scene$Scene3d$UnoptimizedShaders$shadowVertex = {
	src: '\n        precision highp float;\n        \n        attribute highp vec3 position;\n        attribute highp vec3 normal;\n        \n        uniform highp vec4 modelScale;\n        uniform highp mat4 modelMatrix;\n        uniform highp mat4 viewMatrix;\n        uniform highp mat4 projectionMatrix;\n        uniform highp mat4 sceneProperties;\n        uniform highp mat4 shadowLight;\n        \n        const lowp float kDirectionalLight = 1.0;\n        const lowp float kPointLight = 2.0;\n        \n        vec4 getWorldPosition(vec3 modelPosition, vec4 modelScale, mat4 modelMatrix) {\n            vec4 scaledPosition = vec4(modelScale.xyz * modelPosition, 1.0);\n            return modelMatrix * scaledPosition;\n        }\n        \n        vec3 safeNormalize(vec3 vector) {\n            if (vector == vec3(0.0, 0.0, 0.0)) {\n                return vector;\n            } else {\n                return normalize(vector);\n            }\n        }\n        \n        vec3 getWorldNormal(vec3 modelNormal, vec4 modelScale, mat4 modelMatrix) {\n            vec3 normalScale = vec3(modelScale.w / modelScale.x, modelScale.w / modelScale.y, modelScale.w / modelScale.z);\n            return (modelMatrix * vec4(safeNormalize(normalScale * modelNormal), 0.0)).xyz;\n        }\n        \n        vec3 getDirectionToLight(vec3 surfacePosition, vec4 xyz_type, vec4 rgb_parameter) {\n            float lightType = xyz_type.w;\n            if (lightType == kDirectionalLight) {\n                return xyz_type.xyz;\n            } else if (lightType == kPointLight) {\n                vec3 lightPosition = xyz_type.xyz;\n                return normalize(lightPosition - surfacePosition);\n            } else {\n                return vec3(0.0, 0.0, 0.0);\n            }\n        }\n        \n        vec4 shadowVertexPosition(vec3 position, vec3 normal, mat4 shadowLight, vec4 modelScale, mat4 modelMatrix, mat4 viewMatrix, mat4 projectionMatrix, mat4 sceneProperties) {\n            vec4 worldPosition = getWorldPosition(position, modelScale, modelMatrix);\n            vec3 worldNormal = getWorldNormal(normal, vec4(modelScale.xyz, 1.0), modelMatrix);\n            vec4 xyz_type = shadowLight[0];\n            vec4 rgb_parameter = shadowLight[1];\n            vec3 directionToLight = getDirectionToLight(worldPosition.xyz, xyz_type, rgb_parameter);\n            vec3 offset = vec3(0.0, 0.0, 0.0);\n            float sceneDiameter = sceneProperties[3][1];\n            if (dot(directionToLight, worldNormal) <= 0.0) {\n                offset = -sceneDiameter * directionToLight;\n            } else {\n                offset = -0.001 * sceneDiameter * directionToLight;\n            }\n            vec4 offsetPosition = worldPosition + vec4(offset, 0.0);\n            return projectionMatrix * (viewMatrix * offsetPosition);\n        }\n        \n        void main () {\n            gl_Position = shadowVertexPosition(\n                position,\n                normal,\n                shadowLight,\n                modelScale,\n                modelMatrix,\n                viewMatrix,\n                projectionMatrix,\n                sceneProperties\n            );\n        }\n    ',
	attributes: {normal: 'hV', position: 'h9'},
	uniforms: {modelMatrix: 'a', modelScale: 'b', projectionMatrix: 'c', sceneProperties: 'd', shadowLight: 'dY', viewMatrix: 'e'}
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
						{a: modelMatrix, b: modelScale, c: projectionMatrix, d: sceneProperties, dY: shadowLight, e: viewMatrix});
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
		return {cq: x, cr: y, _: z};
	});
var $ianmackenzie$elm_geometry$Axis3d$direction = function (_v0) {
	var axis = _v0;
	return axis.hb;
};
var $ianmackenzie$elm_geometry$Axis3d$originPoint = function (_v0) {
	var axis = _v0;
	return axis.gf;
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
		var qx = a.cq * sinHalfAngle;
		var wx = qw * qx;
		var xx = qx * qx;
		var qy = a.cr * sinHalfAngle;
		var wy = qw * qy;
		var xy = qx * qy;
		var yy = qy * qy;
		var a22 = 1 - (2 * (xx + yy));
		var qz = a._ * sinHalfAngle;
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
		return {fD: true, z: a00, A: a10, B: a20, C: a01, D: a11, E: a21, F: a02, G: a12, H: a22, P: ((p0.cq - (a00 * p0.cq)) - (a01 * p0.cr)) - (a02 * p0._), Q: ((p0.cr - (a10 * p0.cq)) - (a11 * p0.cr)) - (a12 * p0._), R: ((p0._ - (a20 * p0.cq)) - (a21 * p0.cr)) - (a22 * p0._), dW: 1};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Transformed = F2(
	function (a, b) {
		return {$: 6, a: a, b: b};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$compose = F2(
	function (t1, t2) {
		return {
			fD: _Utils_eq(t1.fD, t2.fD),
			z: ((t1.z * t2.z) + (t1.A * t2.C)) + (t1.B * t2.F),
			A: ((t1.z * t2.A) + (t1.A * t2.D)) + (t1.B * t2.G),
			B: ((t1.z * t2.B) + (t1.A * t2.E)) + (t1.B * t2.H),
			C: ((t1.C * t2.z) + (t1.D * t2.C)) + (t1.E * t2.F),
			D: ((t1.C * t2.A) + (t1.D * t2.D)) + (t1.E * t2.G),
			E: ((t1.C * t2.B) + (t1.D * t2.E)) + (t1.E * t2.H),
			F: ((t1.F * t2.z) + (t1.G * t2.C)) + (t1.H * t2.F),
			G: ((t1.F * t2.A) + (t1.G * t2.D)) + (t1.H * t2.G),
			H: ((t1.F * t2.B) + (t1.G * t2.E)) + (t1.H * t2.H),
			P: t2.P + ((((t1.P * t2.z) + (t1.Q * t2.C)) + (t1.R * t2.F)) * t2.dW),
			Q: t2.Q + ((((t1.P * t2.A) + (t1.Q * t2.D)) + (t1.R * t2.G)) * t2.dW),
			R: t2.R + ((((t1.P * t2.B) + (t1.Q * t2.E)) + (t1.R * t2.H)) * t2.dW),
			dW: t1.dW * t2.dW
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
		return {fD: k >= 0, z: 1, A: 0, B: 0, C: 0, D: 1, E: 0, F: 0, G: 0, H: 1, P: oneMinusK * p.cq, Q: oneMinusK * p.cr, R: oneMinusK * p._, dW: k};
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
	var red = _v0.eN;
	var green = _v0.ei;
	var blue = _v0.d9;
	var alpha = _v0.bA;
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
	return {fD: true, z: 1, A: 0, B: 0, C: 0, D: 1, E: 0, F: 0, G: 0, H: 1, P: v.cq, Q: v.cr, R: v._, dW: 1};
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
		return {hb: givenDirection, gf: givenPoint};
	});
var $ianmackenzie$elm_geometry$Axis3d$z = A2($ianmackenzie$elm_geometry$Axis3d$through, $ianmackenzie$elm_geometry$Point3d$origin, $ianmackenzie$elm_geometry$Direction3d$z);
var $author$project$View$PondScene$place = F3(
	function (frame, model, pose) {
		var material = $ianmackenzie$elm_3d_scene$Scene3d$Material$texturedMatte(frame.hK.ia);
		return A2(
			$ianmackenzie$elm_3d_scene$Scene3d$translateBy,
			A3($ianmackenzie$elm_geometry$Vector3d$meters, pose.cq, pose.cr, pose._),
			A3(
				$ianmackenzie$elm_3d_scene$Scene3d$rotateAround,
				$ianmackenzie$elm_geometry$Axis3d$z,
				$ianmackenzie$elm_units$Angle$radians(pose.s),
				A3(
					$ianmackenzie$elm_3d_scene$Scene3d$scaleAbout,
					$ianmackenzie$elm_geometry$Point3d$origin,
					pose.Z,
					function () {
						var _v0 = model.$8;
						if (!_v0.$) {
							var shadow = _v0.a;
							return A3($ianmackenzie$elm_3d_scene$Scene3d$meshWithShadow, material, model.fe, shadow);
						} else {
							return A2($ianmackenzie$elm_3d_scene$Scene3d$mesh, material, model.fe);
						}
					}())));
	});
var $author$project$View$PondScene$still = function (seed) {
	return {
		ds: $author$project$View$Scene$Palette$hash(seed * 17) - 0.5,
		dt: $author$project$View$Scene$Palette$hash(seed * 23) - 0.5,
		s: (2 * $elm$core$Basics$pi) * $author$project$View$Scene$Palette$hash(seed * 29)
	};
};
var $author$project$View$PondScene$swimZ = F4(
	function (frame, depthShown, x, y) {
		return A2(
			$elm$core$Basics$max,
			A2($author$project$View$Scene$Ground$height, x, y) + 0.01,
			frame.aS - depthShown);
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
			ds: x0 + ((x1 - x0) * k0),
			dt: y0 + ((y1 - y0) * k0),
			s: previous + (swing * ease(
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
				return lively ? A3($author$project$View$PondScene$wander, 3.5, seed, frame.dJ) : $author$project$View$PondScene$still(seed);
			});
		var some = F6(
			function (model, size, salt, count, each, t) {
				return A2(
					$elm$core$List$map,
					function (k) {
						var seed = ((t.gx * 31) + (k * 7)) + salt;
						var _v2 = $author$project$View$Scene$Ground$centerOf(t);
						var cx = _v2.a;
						var cy = _v2.b;
						var at = A2(
							around,
							_Utils_Tuple2(cx, cy),
							seed);
						var _v3 = _Utils_Tuple2(cx + (at.ds * 0.95), cy + (at.dt * 0.95));
						var x = _v3.a;
						var y = _v3.b;
						return A3(
							$author$project$View$PondScene$place,
							frame,
							model,
							{
								s: at.s,
								Z: size * (0.9 + (0.2 * $author$project$View$Scene$Palette$hash(seed))),
								cq: x,
								cr: y,
								_: A4($author$project$View$PondScene$swimZ, frame, 0.24, x, y)
							});
					},
					A2(
						$elm$core$List$range,
						1,
						A3($author$project$View$PondScene$dotCount, (t.gx * 101) + salt, count, each)));
			});
		return A2(
			$elm$core$List$concatMap,
			function (c) {
				var t = $author$project$Domain$Pond$waterTile(c);
				var p = A2($author$project$Domain$World$patchAt, c, world).g;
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
							unit.fa,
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
							unit.fa,
							t),
							A6(
							some,
							$author$project$View$Scene$Models$juvenile,
							0.55,
							37,
							$author$project$Domain$Crayfish$juveniles(p),
							unit.hI,
							t),
							A2(
							$elm$core$List$map,
							function (k) {
								var at = $author$project$View$PondScene$still((t.gx * 13) + (k * 5));
								var _v0 = $author$project$View$Scene$Ground$centerOf(t);
								var cx = _v0.a;
								var cy = _v0.b;
								var _v1 = _Utils_Tuple2(cx + (at.ds * 0.8), cy + (at.dt * 0.8));
								var x = _v1.a;
								var y = _v1.b;
								return A3(
									$author$project$View$PondScene$place,
									frame,
									$author$project$View$Scene$Models$burrow,
									{
										s: at.s,
										Z: 1,
										cq: x,
										cr: y,
										_: A4($author$project$View$PondScene$swimZ, frame, 0.16, x, y)
									});
							},
							A2(
								$elm$core$List$range,
								1,
								A3(
									$author$project$View$PondScene$dotCount,
									t.gx * 7,
									$author$project$Domain$Crayfish$burrowed(p) + $author$project$Domain$Crayfish$brooding(p),
									unit.ea)))
						]));
			},
			$author$project$Domain$Pond$waterCells);
	});
var $elm_explorations$webgl$WebGL$Internal$Depth = function (a) {
	return {$: 1, a: a};
};
var $elm_explorations$webgl$WebGL$depth = $elm_explorations$webgl$WebGL$Internal$Depth;
var $author$project$View$Scene$Water$driftFragment = {
	src: '\n        precision highp float;\n        uniform vec3 color;\n        uniform vec3 color2;\n        varying vec3 place;\n\n        void main() {\n            float d = length(place.xy);\n            float a = smoothstep(1.0, 0.75, d) * 0.92;\n            gl_FragColor = vec4(mix(color, color2, step(0.5, place.z)) * a, a);\n        }\n    ',
	attributes: {},
	uniforms: {color: 'dh', color2: 'di'}
};
var $author$project$View$Scene$Water$driftVertex = {
	src: '\n        precision highp float;\n        attribute vec3 start;\n        attribute vec3 corner;\n        uniform mat4 view;\n        uniform float time;\n        uniform float fall;\n        uniform float size;\n        varying vec3 place;\n\n        void main() {\n            float z = mod(start.z - time * fall * (0.7 + corner.z * 0.6), 7.0);\n            float sway = time * 1.3 + corner.z * 40.0;\n            float spin = sway * 1.7;\n            vec3 at = vec3(start.x + sin(sway) * 0.35 + (7.0 - z) * 0.25, start.y + cos(sway * 0.8) * 0.2, z);\n            vec2 q = corner.xy * vec2(1.0, 0.35 + 0.65 * abs(cos(spin))) * size;\n            q = mat2(cos(spin), sin(spin), -sin(spin), cos(spin)) * q;\n            place = corner;\n            gl_Position = view * vec4(at + vec3(q.x, q.y * 0.6, q.y * 0.7), 1.0);\n        }\n    ',
	attributes: {corner: 'fk', start: 'gF'},
	uniforms: {fall: 'dv', size: 'Z', time: 'ip', view: 'iB'}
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
							fk: A3(
								$elm_explorations$linear_algebra$Math$Vector3$vec3,
								x,
								y,
								$author$project$View$Scene$Palette$hash(k * 11)),
							gF: start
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
	var r = _v0.dT;
	var g = _v0.dx;
	var b = _v0.de;
	var a = _v0.c9;
	var color = _v0.dh;
	var alpha = _v0.bA;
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
				c9: 0,
				bA: A2($elm_explorations$webgl$WebGL$Settings$Blend$customAdd, factor1, factor2),
				de: 0,
				dh: A2($elm_explorations$webgl$WebGL$Settings$Blend$customAdd, factor1, factor2),
				dx: 0,
				dT: 0
			});
	});
var $elm_explorations$webgl$WebGL$Internal$DepthTest = F4(
	function (a, b, c, d) {
		return {$: 1, a: a, b: b, c: c, d: d};
	});
var $elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual = function (_v0) {
	var write = _v0.iF;
	var near = _v0.hT;
	var far = _v0.hm;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 515, write, near, far);
};
var $elm_explorations$webgl$WebGL$Settings$Blend$Factor = $elm$core$Basics$identity;
var $elm_explorations$webgl$WebGL$Settings$Blend$one = 1;
var $elm_explorations$webgl$WebGL$Settings$Blend$oneMinusSrcAlpha = 771;
var $author$project$View$Scene$Water$settings = _List_fromArray(
	[
		A2($elm_explorations$webgl$WebGL$Settings$Blend$add, $elm_explorations$webgl$WebGL$Settings$Blend$one, $elm_explorations$webgl$WebGL$Settings$Blend$oneMinusSrcAlpha),
		$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
		{hm: 1, hT: 0, iF: false})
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
							dh: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 0.8, 0.87),
							di: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 0.93, 0.95),
							dv: 0.55,
							Z: 0.085,
							ip: time,
							iB: view
						};
					case 1:
						return {
							dh: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.88, 0.4, 0.12),
							di: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.96, 0.72, 0.2),
							dv: 0.7,
							Z: 0.11,
							ip: time,
							iB: view
						};
					default:
						return {
							dh: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 1, 1, 1),
							di: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, 0.93, 0.97, 1),
							dv: 0.8,
							Z: 0.055,
							ip: time,
							iB: view
						};
				}
			}());
	});
var $ianmackenzie$elm_3d_camera$Camera3d$eyePoint = function (camera) {
	return $ianmackenzie$elm_geometry$Frame3d$originPoint(
		$ianmackenzie$elm_3d_camera$Camera3d$frame(camera));
};
var $author$project$View$Scene$Models$fence = function () {
	var half = 0.94;
	var side = function (a) {
		return A2(
			$author$project$View$Scene$Shape$turn,
			a,
			$elm$core$List$concat(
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
								_Utils_Tuple3(half * k, -half, -0.75),
								_Utils_Tuple3(half * k, -half, 0.5));
						},
						_List_fromArray(
							[-1, 0])),
						A2(
						$elm$core$List$concatMap,
						function (z) {
							return A5(
								$author$project$View$Scene$Shape$stick,
								3,
								21,
								_Utils_Tuple2(0.014, 0.014),
								_Utils_Tuple3(-half, -half, z),
								_Utils_Tuple3(half, -half, z));
						},
						_List_fromArray(
							[-0.12, 0.12, 0.38])),
						A2(
						$elm$core$List$concatMap,
						function (k) {
							var x = (-half) + (((2 * half) * k) / 8);
							var x1 = x + ((2 * half) / 8);
							return _Utils_ap(
								A5(
									$author$project$View$Scene$Shape$stick,
									3,
									21,
									_Utils_Tuple2(0.009, 0.009),
									_Utils_Tuple3(x, -half, -0.35),
									_Utils_Tuple3(x1, -half, 0.38)),
								A5(
									$author$project$View$Scene$Shape$stick,
									3,
									21,
									_Utils_Tuple2(0.009, 0.009),
									_Utils_Tuple3(x1, -half, -0.35),
									_Utils_Tuple3(x, -half, 0.38)));
						},
						A2($elm$core$List$range, 0, 7))
					])));
	};
	return $author$project$View$Scene$Models$unshaded(
		A2(
			$elm$core$List$map,
			function (k) {
				return side((k * $elm$core$Basics$pi) / 2);
			},
			_List_fromArray(
				[0, 1, 2, 3])));
}();
var $author$project$View$PondScene$movedTo = F3(
	function (config, world, from) {
		return A2(
			$elm$core$Maybe$andThen,
			function (to) {
				return $elm$core$Result$toMaybe(
					A3($author$project$Domain$World$movedFence, from, to, world));
			},
			A2($elm$core$Maybe$andThen, $author$project$Domain$Pond$water, config.aq));
	});
var $author$project$View$PondScene$fences = F3(
	function (frame, config, world) {
		var at = function (cells) {
			var centers = A2(
				$elm$core$List$map,
				A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, $author$project$View$Scene$Ground$centerOf),
				cells);
			var n = A2(
				$elm$core$Basics$max,
				1,
				$elm$core$List$length(centers));
			return _Utils_Tuple2(
				$elm$core$List$sum(
					A2($elm$core$List$map, $elm$core$Tuple$first, centers)) / n,
				$elm$core$List$sum(
					A2($elm$core$List$map, $elm$core$Tuple$second, centers)) / n);
		};
		var draw = function (cells) {
			var lifted = function () {
				var _v1 = config.k;
				if ((!_v1.$) && (_v1.a.$ === 1)) {
					var from = _v1.a.a;
					return A2($elm$core$List$member, from, cells) ? $elm$core$Maybe$Just(from) : $elm$core$Maybe$Nothing;
				} else {
					return $elm$core$Maybe$Nothing;
				}
			}();
			var _v0 = at(
				A2(
					$elm$core$Maybe$withDefault,
					cells,
					A2(
						$elm$core$Maybe$andThen,
						function (from) {
							return A3($author$project$View$PondScene$movedTo, config, world, from);
						},
						lifted)));
			var x = _v0.a;
			var y = _v0.b;
			return A3(
				$author$project$View$PondScene$place,
				frame,
				$author$project$View$Scene$Models$fence,
				{
					s: 0,
					Z: 1,
					cq: x,
					cr: y,
					_: _Utils_eq(lifted, $elm$core$Maybe$Nothing) ? 0 : 0.45
				});
		};
		return A2($elm$core$List$map, draw, world.ao);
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
					return (t.cu - $author$project$Domain$World$drawdownNow(world)) > 0.15;
				},
				A2($elm$core$List$map, $author$project$Domain$Pond$waterTile, $author$project$Domain$Pond$waterCells)));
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
								A2($author$project$Domain$Natives$get, species, world.hS) / each))));
			});
		var roam = F2(
			function (period, seed) {
				var t = (frame.dJ / period) + $author$project$View$Scene$Palette$hash(seed * 5);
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
								s: A2($elm$core$Basics$atan2, by - ay, bx - ax) + (0.12 * $elm$core$Basics$sin((frame.ip * 5) + seed)),
								cq: x,
								cr: y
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
							$author$project$View$PondScene$place,
							frame,
							model,
							{
								s: p.s,
								Z: size,
								cq: p.cq,
								cr: p.cr,
								_: A4($author$project$View$PondScene$swimZ, frame, depthShown, p.cq, p.cr)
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
									$author$project$View$PondScene$place,
									frame,
									$author$project$View$Scene$Models$dragonfly,
									{
										s: p.s,
										Z: 0.95,
										cq: p.cq + (0.4 * $elm$core$Basics$sin((frame.ip * 0.9) + k)),
										cr: p.cr + (0.3 * $elm$core$Basics$cos((frame.ip * 0.7) + k)),
										_: (0.75 + (0.35 * $author$project$View$Scene$Palette$hash(k))) + (0.08 * $elm$core$Basics$sin((frame.ip * 3) + k))
									});
							},
							A2(roam, 5, 1600 + k));
					}),
					A2(
					$elm$core$List$filterMap,
					A5(swimmer, $author$project$View$Scene$Models$carp, 1900, 11, 1.35, 0.28),
					A2($elm$core$List$range, 1, world.ec))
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
		var _v0 = _Utils_Tuple2(config.k, config.aq);
		if ((!_v0.a.$) && (!_v0.b.$)) {
			switch (_v0.a.a.$) {
				case 0:
					var from = _v0.a.a.a;
					var over = _v0.b.a;
					var t = $author$project$Domain$Pond$tileAt(over);
					var ok = function (wc) {
						return (!A2($author$project$Domain$WaterDict$member, wc, world.iv)) && (_Utils_eq(
							A2($author$project$Domain$World$fenceAt, wc, world),
							$elm$core$Maybe$Nothing) && (!_Utils_eq(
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
				case 1:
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
				default:
					var _v3 = _v0.a.a;
					var over = _v0.b.a;
					var _v4 = $author$project$Domain$Pond$water(over);
					if (!_v4.$) {
						var c = _v4.a;
						return A2(
							plot,
							A2($author$project$Domain$World$plotAt, c, world),
							over);
					} else {
						return _List_Nil;
					}
			}
		} else {
			return _List_Nil;
		}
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
			world.el);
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
	return t.eV === 2;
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
			var _v0 = _Utils_Tuple2(config.k, t.e3);
			_v0$0:
			while (true) {
				if (!_v0.b.$) {
					if ((!_v0.a.$) && (_v0.a.a.$ === 2)) {
						break _v0$0;
					} else {
						var wc = _v0.b.a;
						return (A2($author$project$Domain$WaterDict$member, wc, world.iv) && $author$project$Domain$World$trapsWorking(world)) || (!_Utils_eq(
							A2($author$project$Domain$World$fenceAt, wc, world),
							$elm$core$Maybe$Nothing));
					}
				} else {
					if ((!_v0.a.$) && (_v0.a.a.$ === 2)) {
						break _v0$0;
					} else {
						var _v2 = _v0.b;
						return false;
					}
				}
			}
			var _v1 = _v0.a.a;
			return false;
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
						config.hY(t.fh)),
						$elm$svg$Svg$Events$onMouseDown(
						config.h$(t.fh)),
						$elm$svg$Svg$Events$onMouseUp(
						config.h0(t.fh))
					]),
				_Utils_ap(
					(!_Utils_eq(config.k, $elm$core$Maybe$Nothing)) ? _List_fromArray(
						[
							$elm$svg$Svg$Events$onMouseOver(
							config.hZ(
								$elm$core$Maybe$Just(t.fh)))
						]) : _List_Nil,
					movable ? _List_fromArray(
						[
							A2(
							$elm$svg$Svg$Events$preventDefaultOn,
							'touchstart',
							$elm$json$Json$Decode$succeed(
								_Utils_Tuple2(
									config.h5(t.fh),
									true)))
						]) : _List_Nil)),
			_List_Nil);
	});
var $elm$svg$Svg$Attributes$id = _VirtualDom_attribute('id');
var $elm$svg$Svg$Attributes$offset = _VirtualDom_attribute('offset');
var $author$project$View$PondScene$openPlots = F3(
	function (corners, config, world) {
		var usable = function (test) {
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
				A2(
					$elm$core$List$filter,
					function (c) {
						var _v2 = test(c);
						if (!_v2.$) {
							return true;
						} else {
							return false;
						}
					},
					$author$project$Domain$Pond$waterCells));
		};
		var _v0 = config.k;
		_v0$2:
		while (true) {
			if (!_v0.$) {
				switch (_v0.a.$) {
					case 2:
						var _v1 = _v0.a;
						return usable(
							function (c) {
								return A2($author$project$Domain$World$plotAt, c, world);
							});
					case 1:
						var from = _v0.a.a;
						return usable(
							function (c) {
								return A3($author$project$Domain$World$movedFence, from, c, world);
							});
					default:
						break _v0$2;
				}
			} else {
				break _v0$2;
			}
		}
		return _List_Nil;
	});
var $author$project$View$PondScene$popup = F2(
	function (above, p) {
		var _v0 = A2(
			above,
			$author$project$Domain$Pond$tileAt(p.fh),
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
					$author$project$View$PondScene$f(y - (p.r * 0.02))),
					$elm$svg$Svg$Attributes$textAnchor('middle'),
					$elm$svg$Svg$Attributes$class('popup'),
					$elm$svg$Svg$Attributes$opacity(
					$author$project$View$PondScene$f(
						A3($elm$core$Basics$clamp, 0, 1, 1 - (p.r / 1500))))
				]),
			_List_fromArray(
				[
					$elm$svg$Svg$text(p.O)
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
			$author$project$Domain$Pond$tileAt(p.fh),
			0);
		var x = _v0.a;
		var y = _v0.b;
		var ring = function (delay) {
			var k = (p.r - delay) / 900;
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
			point(config.h4)),
			A2(
			$elm$svg$Svg$Events$preventDefaultOn,
			'touchend',
			point(config.h3)),
			A2(
			$elm$svg$Svg$Events$on,
			'touchcancel',
			$elm$json$Json$Decode$succeed(config.h2))
		]);
	var _v0 = config.k;
	_v0$2:
	while (true) {
		if (!_v0.$) {
			switch (_v0.a.$) {
				case 0:
					return follow;
				case 1:
					return follow;
				default:
					break _v0$2;
			}
		} else {
			break _v0$2;
		}
	}
	return _List_Nil;
};
var $author$project$View$PondScene$overlay = F3(
	function (frame, config, world) {
		var corners = function (t) {
			var _v3 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v3.a;
			var y = _v3.b;
			var z = A2(
				$elm$core$Basics$max,
				frame.aS,
				A2($author$project$View$Scene$Ground$height, x, y));
			return A2(
				$elm$core$String$join,
				' ',
				A2(
					$elm$core$List$map,
					function (_v5) {
						var sx = _v5.a;
						var sy = _v5.b;
						return $author$project$View$PondScene$f(sx) + (',' + $author$project$View$PondScene$f(sy));
					},
					A2(
						$elm$core$List$map,
						function (_v4) {
							var dx = _v4.a;
							var dy = _v4.b;
							return A4($author$project$View$PondScene$project, frame.cj, x + dx, y + dy, z);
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
				var _v2 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v2.a;
				var y = _v2.b;
				return A4(
					$author$project$View$PondScene$project,
					frame.cj,
					x,
					y,
					A2(
						$elm$core$Basics$max,
						frame.aS,
						A2($author$project$View$Scene$Ground$height, x, y)) + up);
			});
		return A2(
			$elm$svg$Svg$svg,
			_Utils_ap(
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$viewBox(
						'0 0 ' + ($author$project$View$PondScene$f(frame.cj.a0) + (' ' + $author$project$View$PondScene$f(frame.cj.ap)))),
						$elm$svg$Svg$Attributes$style(
						'--label:' + $author$project$View$PondScene$f(frame.cj.ek)),
						$elm$svg$Svg$Attributes$id('pond-svg'),
						$elm$svg$Svg$Attributes$class(
						function () {
							var _v0 = config.k;
							if (_v0.$ === 1) {
								return 'pond-svg';
							} else {
								if (_v0.a.$ === 2) {
									var _v1 = _v0.a;
									return 'pond-svg choosing';
								} else {
									return 'pond-svg dragging';
								}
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
						$author$project$Domain$Pond$waterCells)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						$author$project$View$PondScene$ripple(above),
						config.aA)),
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
						$author$project$Domain$Pond$allTiles)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondScene$dropMark, corners, config, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondScene$gains, above, config.g8, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						$author$project$View$PondScene$popup(above),
						config.aA))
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
					A2($author$project$Domain$World$patchAt, c, world).eK * 4);
				var _v0 = $author$project$View$Scene$Ground$centerOf(t);
				var x = _v0.a;
				var y = _v0.b;
				var heading = (($elm$core$Basics$floor(
					4 * $author$project$View$Scene$Palette$hash(t.gx * 7)) * $elm$core$Basics$pi) / 2) + (0.12 * $elm$core$Basics$sin((frame.ip * 0.5) + x));
				var bed = A2($author$project$View$Scene$Ground$height, x, y);
				var draw = F3(
					function (models, z, size) {
						return A2(
							$elm$core$Maybe$map,
							function (m) {
								return A3(
									$author$project$View$PondScene$place,
									frame,
									m,
									{s: heading, Z: size, cq: x, cr: y, _: z});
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
							A3($elm$core$Basics$clamp, 0.3, 1.1, 0.3 + (0.75 * (frame.aS - bed)))),
							((t.cu < 1.1) && ($author$project$View$Scene$Palette$hash(t.gx * 83) < 0.5)) ? A3(
							draw,
							(frame.cY === 1) ? $author$project$View$PondScene$floweringPads : $author$project$View$PondScene$padModels,
							A2(
								$elm$core$Basics$max,
								bed + 0.03,
								(frame.aS + 0.012) + (0.006 * $elm$core$Basics$sin((frame.ip * 1.2) + (x * 2)))),
							1) : $elm$core$Maybe$Nothing
						]));
			},
			$author$project$Domain$Pond$waterCells);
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
		{cq: x, cr: y});
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight = $ianmackenzie$elm_3d_scene$Scene3d$Light$chromaticity(
	{cq: 0.31271, cr: 0.32902});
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
		var x = _v1.cq;
		var y = _v1.cr;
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
		var _v1 = $ianmackenzie$elm_geometry$Direction3d$unwrap(light.hb);
		var x = _v1.cq;
		var y = _v1.cr;
		var z = _v1._;
		var _v2 = A2($ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb, light.ej, light.ed);
		var rgb = _v2;
		return {
			de: $elm_explorations$linear_algebra$Math$Vector4$getZ(rgb),
			g1: shadowFlag,
			dx: $elm_explorations$linear_algebra$Math$Vector4$getY(rgb),
			eJ: 0,
			dT: $elm_explorations$linear_algebra$Math$Vector4$getX(rgb),
			eX: 1,
			cq: -x,
			cr: -y,
			_: -z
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
	{cq: 0, cr: 0, _: -1});
var $ianmackenzie$elm_3d_scene$Scene3d$NoToneMapping = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$noToneMapping = $ianmackenzie$elm_3d_scene$Scene3d$NoToneMapping;
var $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled = {de: 0, g1: false, dx: 0, eJ: 0, dT: 0, eX: 0, cq: 0, cr: 0, _: 0};
var $ianmackenzie$elm_units$Quantity$float = function (value) {
	return value;
};
var $ianmackenzie$elm_units$Illuminance$inLux = function (_v0) {
	var numLux = _v0;
	return numLux;
};
var $ianmackenzie$elm_geometry$Direction3d$reverse = function (_v0) {
	var d = _v0;
	return {cq: -d.cq, cr: -d.cr, _: -d._};
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$soft = function (light) {
	soft:
	while (true) {
		if (_Utils_eq(light.hF, $ianmackenzie$elm_units$Quantity$zero) && _Utils_eq(light.hG, $ianmackenzie$elm_units$Quantity$zero)) {
			return $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled;
		} else {
			if (A2(
				$ianmackenzie$elm_units$Quantity$greaterThan,
				$ianmackenzie$elm_units$Quantity$abs(light.hF),
				$ianmackenzie$elm_units$Quantity$abs(light.hG))) {
				var $temp$light = {
					ed: light.ed,
					hF: light.hG,
					hG: light.hF,
					e$: $ianmackenzie$elm_geometry$Direction3d$reverse(light.e$)
				};
				light = $temp$light;
				continue soft;
			} else {
				var nitsBelow = $elm$core$Basics$abs(
					$ianmackenzie$elm_units$Illuminance$inLux(light.hG) / $elm$core$Basics$pi);
				var nitsAbove = $elm$core$Basics$abs(
					$ianmackenzie$elm_units$Illuminance$inLux(light.hF) / $elm$core$Basics$pi);
				var _v0 = $ianmackenzie$elm_geometry$Direction3d$unwrap(light.e$);
				var x = _v0.cq;
				var y = _v0.cr;
				var z = _v0._;
				var _v1 = A2(
					$ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb,
					$ianmackenzie$elm_units$Quantity$float(1),
					light.ed);
				var rgb = _v1;
				return {
					de: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getZ(rgb),
					g1: false,
					dx: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getY(rgb),
					eJ: nitsBelow / nitsAbove,
					dT: nitsAbove * $elm_explorations$linear_algebra$Math$Vector4$getX(rgb),
					eX: 3,
					cq: x,
					cr: y,
					_: z
				};
			}
		}
	}
};
var $ianmackenzie$elm_3d_scene$Scene3d$Light$overhead = function (_arguments) {
	return $ianmackenzie$elm_3d_scene$Scene3d$Light$soft(
		{ed: _arguments.ed, hF: _arguments.ej, hG: $ianmackenzie$elm_units$Quantity$zero, e$: _arguments.e$});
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
	return properties.g1;
};
var $ianmackenzie$elm_3d_scene$Scene3d$lightPair = F2(
	function (_v0, _v1) {
		var first = _v0;
		var second = _v1;
		return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
			{fM: first.cq, fN: first.dT, fO: second.cq, fP: second.dT, fQ: first.cr, fR: first.dx, fS: second.cr, fT: second.dx, fU: first._, fV: first.de, fW: second._, fX: second.de, fY: first.eX, fZ: first.eJ, f_: second.eX, f$: second.eJ});
	});
var $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled = _Utils_Tuple2(
	{
		cO: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dD: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dE: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled),
		dF: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled, $ianmackenzie$elm_3d_scene$Scene3d$Light$disabled)
	},
	A4($elm_explorations$linear_algebra$Math$Vector4$vec4, 0, 0, 0, 0));
var $ianmackenzie$elm_3d_scene$Scene3d$noLights = $ianmackenzie$elm_3d_scene$Scene3d$SingleUnshadowedPass($ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled.a);
var $ianmackenzie$elm_3d_scene$Scene3d$singleLight = function (_v0) {
	var light = _v0;
	return $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
		{fM: light.cq, fN: light.dT, fO: 0, fP: 0, fQ: light.cr, fR: light.dx, fS: 0, fT: 0, fU: light._, fV: light.de, fW: 0, fX: 0, fY: light.eX, fZ: light.eJ, f_: 0, f$: 0});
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
					cO: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, first, second),
					dD: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, third, fourth),
					dE: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, fifth, sixth),
					dF: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, seventh, eigth)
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
						cO: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, light0, light1),
						dD: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, light2, light3),
						dE: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, fifth, sixth),
						dF: A2($ianmackenzie$elm_3d_scene$Scene3d$lightPair, seventh, eigth)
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
		{fM: transformation.z, fN: transformation.C, fO: transformation.F, fP: transformation.P, fQ: transformation.A, fR: transformation.D, fS: transformation.G, fT: transformation.Q, fU: transformation.B, fV: transformation.E, fW: transformation.H, fX: transformation.R, fY: 0, fZ: 0, f_: 0, f$: 1});
};
var $ianmackenzie$elm_3d_scene$Scene3d$createRenderPass = F5(
	function (sceneProperties, viewMatrix, projectionMatrix, transformation, drawFunction) {
		var normalSign = transformation.fD ? 1 : (-1);
		var modelScale = A4($elm_explorations$linear_algebra$Math$Vector4$vec4, transformation.dW, transformation.dW, transformation.dW, normalSign);
		return A6(
			drawFunction,
			sceneProperties,
			modelScale,
			$ianmackenzie$elm_3d_scene$Scene3d$Transformation$modelMatrix(transformation),
			transformation.fD,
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
						accumulated.N);
					return {N: updatedMeshes, W: accumulated.W, Y: accumulated.Y, p: accumulated.p};
				case 2:
					var meshDrawFunction = node.b;
					var updatedMeshes = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, meshDrawFunction),
						accumulated.p);
					return {N: accumulated.N, W: accumulated.W, Y: accumulated.Y, p: updatedMeshes};
				case 4:
					var pointDrawFunction = node.b;
					var updatedPoints = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, pointDrawFunction),
						accumulated.W);
					return {N: accumulated.N, W: updatedPoints, Y: accumulated.Y, p: accumulated.p};
				case 3:
					var shadowDrawFunction = node.a;
					var updatedShadows = A2(
						$elm$core$List$cons,
						A5($ianmackenzie$elm_3d_scene$Scene3d$createRenderPass, sceneProperties, viewMatrix, projectionMatrix, currentTransformation, shadowDrawFunction),
						accumulated.Y);
					return {N: accumulated.N, W: accumulated.W, Y: updatedShadows, p: accumulated.p};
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
	var write = _v0.iF;
	var near = _v0.hT;
	var far = _v0.hm;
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
		{hm: 1, hT: 0, iF: false}),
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
	{fq: 1, fC: 0, f9: 5});
var $ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadMesh = $elm_explorations$webgl$WebGL$triangleStrip(
	_List_fromArray(
		[
			{
			h9: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, -1, -1)
		},
			{
			h9: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, 1, -1)
		},
			{
			h9: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, -1, 1)
		},
			{
			h9: A2($elm_explorations$linear_algebra$Math$Vector2$vec2, 1, 1)
		}
		]));
var $ianmackenzie$elm_3d_scene$Scene3d$fullScreenQuadVertexShader = {
	src: '\n        precision lowp float;\n\n        attribute vec2 position;\n\n        void main() {\n            gl_Position = vec4(position, 0.0, 1.0);\n        }\n    ',
	attributes: {position: 'h9'},
	uniforms: {}
};
var $elm_explorations$webgl$WebGL$Settings$StencilTest$test = function (stencilTest) {
	return A3(
		$elm_explorations$webgl$WebGL$Settings$StencilTest$testSeparate,
		{eu: stencilTest.eu, eO: stencilTest.eO, e6: stencilTest.e6},
		{cE: stencilTest.cE, c$: stencilTest.c$, c7: stencilTest.c7, c8: stencilTest.c8},
		{cE: stencilTest.cE, c$: stencilTest.c$, c7: stencilTest.c7, c8: stencilTest.c8});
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
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, eu: 0, eO: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, e6: $ianmackenzie$elm_3d_scene$Scene3d$lowerFourBits, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace});
var $elm_explorations$webgl$WebGL$Settings$StencilTest$greater = 516;
var $elm_explorations$webgl$WebGL$Settings$StencilTest$invert = 5386;
var $ianmackenzie$elm_3d_scene$Scene3d$singleLightMask = function (index) {
	return A2($elm$core$Basics$pow, 2, index + 4);
};
var $ianmackenzie$elm_3d_scene$Scene3d$storeStencilValue = function (lightIndex) {
	return $ianmackenzie$elm_3d_scene$Scene3d$updateStencil(
		{
			cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep,
			eu: $ianmackenzie$elm_3d_scene$Scene3d$lowerFourBits,
			eO: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount,
			c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$greater,
			e6: $ianmackenzie$elm_3d_scene$Scene3d$singleLightMask(lightIndex),
			c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$invert,
			c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$invert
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
	var write = _v0.iF;
	var near = _v0.hT;
	var far = _v0.hm;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 513, write, near, far);
};
var $elm_explorations$webgl$WebGL$Settings$DepthTest$default = $elm_explorations$webgl$WebGL$Settings$DepthTest$less(
	{hm: 1, hT: 0, iF: true});
var $ianmackenzie$elm_3d_scene$Scene3d$drawNormally = A2($elm$core$List$cons, $elm_explorations$webgl$WebGL$Settings$DepthTest$default, $ianmackenzie$elm_3d_scene$Scene3d$blendSettings);
var $elm_explorations$webgl$WebGL$Settings$StencilTest$equal = 514;
var $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits = 240;
var $ianmackenzie$elm_3d_scene$Scene3d$drawOutsideStencil = A2(
	$elm$core$List$cons,
	$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
		{hm: 1, hT: 0, iF: true}),
	A2(
		$elm$core$List$cons,
		$elm_explorations$webgl$WebGL$Settings$StencilTest$test(
			{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, eu: $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits, eO: 0, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$equal, e6: 0, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep}),
		$ianmackenzie$elm_3d_scene$Scene3d$blendSettings));
var $elm_explorations$webgl$WebGL$Settings$DepthTest$equal = function (_v0) {
	var write = _v0.iF;
	var near = _v0.hT;
	var far = _v0.hm;
	return A4($elm_explorations$webgl$WebGL$Internal$DepthTest, 514, write, near, far);
};
var $ianmackenzie$elm_3d_scene$Scene3d$drawWhereDepthTestEqual = A2(
	$elm$core$List$cons,
	$elm_explorations$webgl$WebGL$Settings$DepthTest$equal(
		{hm: 1, hT: 0, iF: true}),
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
			gf: $ianmackenzie$elm_geometry$Point3d$unsafe(
				{cq: transformation.P, cr: transformation.Q, _: transformation.R}),
			gU: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cq: transformation.z, cr: transformation.A, _: transformation.B}),
			gV: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cq: transformation.C, cr: transformation.D, _: transformation.E}),
			iO: $ianmackenzie$elm_geometry$Direction3d$unsafe(
				{cq: transformation.F, cr: transformation.G, _: transformation.H})
		});
};
var $ianmackenzie$elm_geometry$BoundingBox3d$union = F2(
	function (firstBox, secondBox) {
		var _v0 = secondBox;
		var b2 = _v0;
		var _v1 = firstBox;
		var b1 = _v1;
		return {
			f1: A2($elm$core$Basics$max, b1.f1, b2.f1),
			f2: A2($elm$core$Basics$max, b1.f2, b2.f2),
			f3: A2($elm$core$Basics$max, b1.f3, b2.f3),
			f4: A2($elm$core$Basics$min, b1.f4, b2.f4),
			f5: A2($elm$core$Basics$min, b1.f5, b2.f5),
			f6: A2($elm$core$Basics$min, b1.f6, b2.f6)
		};
	});
var $ianmackenzie$elm_geometry$BoundingBox3d$withDimensions = F2(
	function (givenDimensions, givenCenterPoint) {
		var _v0 = givenCenterPoint;
		var x = _v0.cq;
		var y = _v0.cr;
		var z = _v0._;
		var _v1 = givenDimensions;
		var dx = _v1.a;
		var dy = _v1.b;
		var dz = _v1.c;
		var halfDx = $elm$core$Basics$abs(dx) / 2;
		var halfDy = $elm$core$Basics$abs(dy) / 2;
		var halfDz = $elm$core$Basics$abs(dz) / 2;
		return {f1: x + halfDx, f2: y + halfDy, f3: z + halfDz, f4: x - halfDx, f5: y - halfDy, f6: z - halfDz};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$updateViewBounds = F4(
	function (viewFrame, scale, modelBounds, current) {
		var originalCenter = modelBounds.g2;
		var modelZDimension = (2 * modelBounds.hw) * scale;
		var modelYDimension = (2 * modelBounds.hv) * scale;
		var modelXDimension = (2 * modelBounds.hu) * scale;
		var modelCenterZ = originalCenter._ * scale;
		var modelCenterY = originalCenter.cr * scale;
		var modelCenterX = originalCenter.cq * scale;
		var k = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$zDirection(viewFrame));
		var zDimension = ($elm$core$Basics$abs(modelXDimension * k.cq) + $elm$core$Basics$abs(modelYDimension * k.cr)) + $elm$core$Basics$abs(modelZDimension * k._);
		var j = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$yDirection(viewFrame));
		var yDimension = ($elm$core$Basics$abs(modelXDimension * j.cq) + $elm$core$Basics$abs(modelYDimension * j.cr)) + $elm$core$Basics$abs(modelZDimension * j._);
		var i = $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$xDirection(viewFrame));
		var xDimension = ($elm$core$Basics$abs(modelXDimension * i.cq) + $elm$core$Basics$abs(modelYDimension * i.cr)) + $elm$core$Basics$abs(modelZDimension * i._);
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
						var localScale = scale * transformation.dW;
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
var $ianmackenzie$elm_3d_scene$Scene3d$Transformation$identity = {fD: true, z: 1, A: 0, B: 0, C: 0, D: 1, E: 0, F: 0, G: 0, H: 1, P: 0, Q: 0, R: 0, dW: 1};
var $ianmackenzie$elm_units$Length$inMeters = function (_v0) {
	var numMeters = _v0;
	return numMeters;
};
var $ianmackenzie$elm_3d_scene$Scene3d$initStencil = $ianmackenzie$elm_3d_scene$Scene3d$updateStencil(
	{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, eu: 0, eO: $ianmackenzie$elm_3d_scene$Scene3d$initialStencilCount, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$always, e6: 255, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$replace});
var $ianmackenzie$elm_3d_scene$Scene3d$drawInsideStencil = function (lightMask) {
	return A2(
		$elm$core$List$cons,
		$elm_explorations$webgl$WebGL$Settings$DepthTest$lessOrEqual(
			{hm: 1, hT: 0, iF: true}),
		A2(
			$elm$core$List$cons,
			$elm_explorations$webgl$WebGL$Settings$StencilTest$test(
				{cE: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, eu: $ianmackenzie$elm_3d_scene$Scene3d$upperFourBits, eO: lightMask, c$: $elm_explorations$webgl$WebGL$Settings$StencilTest$equal, e6: 0, c7: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep, c8: $elm_explorations$webgl$WebGL$Settings$StencilTest$keep}),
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
var $ianmackenzie$elm_geometry$Point3d$toMeters = function (_v0) {
	var pointCoordinates = _v0;
	return pointCoordinates;
};
var $elm_explorations$linear_algebra$Math$Matrix4$toRecord = _MJS_m4x4toRecord;
var $ianmackenzie$elm_3d_scene$Scene3d$writeDepth = _List_fromArray(
	[
		$elm_explorations$webgl$WebGL$Settings$DepthTest$default,
		A4($elm_explorations$webgl$WebGL$Settings$colorMask, false, false, false, false)
	]);
var $ianmackenzie$elm_3d_scene$Scene3d$toWebGLEntities = function (_arguments) {
	var cameraFrame = $ianmackenzie$elm_3d_camera$Camera3d$frame(_arguments.cx);
	var _v0 = $ianmackenzie$elm_3d_scene$Scene3d$Entity$group(_arguments.hg);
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
		var viewMatrix = $ianmackenzie$elm_3d_camera$WebGL$Matrices$viewMatrix(_arguments.cx);
		var _v2 = function () {
			var _v3 = _arguments.ir;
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
		var _v4 = A2($ianmackenzie$elm_3d_scene$Scene3d$computeClipDepths, _arguments.g5, viewBounds);
		var nearClipDepth = _v4.a;
		var farClipDepth = _v4.b;
		var projectionMatrix = A2(
			$ianmackenzie$elm_3d_camera$WebGL$Matrices$projectionMatrix,
			_arguments.cx,
			{fc: _arguments.fc, hn: farClipDepth, hU: nearClipDepth});
		var projectionType = $elm_explorations$linear_algebra$Math$Matrix4$toRecord(projectionMatrix).f$;
		var eyePointOrDirectionToCamera = (!projectionType) ? $ianmackenzie$elm_geometry$Point3d$toMeters(
			$ianmackenzie$elm_3d_camera$Camera3d$eyePoint(_arguments.cx)) : $ianmackenzie$elm_geometry$Direction3d$unwrap(
			$ianmackenzie$elm_geometry$Frame3d$zDirection(cameraFrame));
		var _v5 = _arguments.hi;
		var exposureLuminance = _v5;
		var _v6 = A2($ianmackenzie$elm_3d_scene$Scene3d$ColorConversions$chromaticityToLinearRgb, exposureLuminance, _arguments.iD);
		var referenceWhite = _v6;
		var sceneProperties = $elm_explorations$linear_algebra$Math$Matrix4$fromRecord(
			{
				fM: 0,
				fN: eyePointOrDirectionToCamera.cq,
				fO: $elm_explorations$linear_algebra$Math$Vector4$getX(referenceWhite),
				fP: _arguments.$9,
				fQ: 0,
				fR: eyePointOrDirectionToCamera.cr,
				fS: $elm_explorations$linear_algebra$Math$Vector4$getY(referenceWhite),
				fT: $ianmackenzie$elm_units$Length$inMeters(
					$ianmackenzie$elm_3d_scene$Scene3d$sceneDiameter(viewBounds)),
				fU: 0,
				fV: eyePointOrDirectionToCamera._,
				fW: $elm_explorations$linear_algebra$Math$Vector4$getZ(referenceWhite),
				fX: toneMapType,
				fY: 0,
				fZ: projectionType,
				f_: 0,
				f$: toneMapParam
			});
		var renderPasses = A6(
			$ianmackenzie$elm_3d_scene$Scene3d$collectRenderPasses,
			sceneProperties,
			viewMatrix,
			projectionMatrix,
			$ianmackenzie$elm_3d_scene$Scene3d$Transformation$identity,
			rootNode,
			{N: _List_Nil, W: _List_Nil, Y: _List_Nil, p: _List_Nil});
		var _v7 = _arguments.hJ;
		switch (_v7.$) {
			case 0:
				var lightMatrices = _v7.a;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.N,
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
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.W, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
						]));
			case 1:
				var lightMatrices = _v7.a;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.N, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally),
							_List_fromArray(
							[$ianmackenzie$elm_3d_scene$Scene3d$initStencil]),
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.Y, lightMatrices.cO, $ianmackenzie$elm_3d_scene$Scene3d$createShadowStencil),
							_List_fromArray(
							[
								$ianmackenzie$elm_3d_scene$Scene3d$storeStencilValue(0)
							]),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.N,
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
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.W, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
						]));
			default:
				var shadowCasters = _v7.a;
				var allLightMatrices = _v7.b;
				return $elm$core$List$concat(
					_List_fromArray(
						[
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$call,
							renderPasses.N,
							_Utils_Tuple2(allLightMatrices, $ianmackenzie$elm_3d_scene$Scene3d$allLightsEnabled),
							$ianmackenzie$elm_3d_scene$Scene3d$drawNormally),
							_List_fromArray(
							[$ianmackenzie$elm_3d_scene$Scene3d$initStencil]),
							A2($ianmackenzie$elm_3d_scene$Scene3d$createShadows, renderPasses.Y, shadowCasters),
							A3(
							$ianmackenzie$elm_3d_scene$Scene3d$renderWithinShadows,
							renderPasses.N,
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
							A3($ianmackenzie$elm_3d_scene$Scene3d$call, renderPasses.W, $ianmackenzie$elm_3d_scene$Scene3d$lightingDisabled, $ianmackenzie$elm_3d_scene$Scene3d$drawNormally)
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
			cq: cosPhi * $elm$core$Basics$cos(theta),
			cr: cosPhi * $elm$core$Basics$sin(theta),
			_: $elm$core$Basics$sin(phi)
		};
	});
var $author$project$View$PondScene$render = F4(
	function (st, season, shadows, entities) {
		var bounce = $ianmackenzie$elm_3d_scene$Scene3d$Light$overhead(
			{
				ed: $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight,
				ej: $ianmackenzie$elm_units$Illuminance$lux(17000),
				e$: $ianmackenzie$elm_geometry$Direction3d$negativeZ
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
				ed: $ianmackenzie$elm_3d_scene$Scene3d$Light$skylight,
				ej: $ianmackenzie$elm_units$Illuminance$lux(skyLux),
				e$: $ianmackenzie$elm_geometry$Direction3d$positiveZ
			});
		var sun = A2(
			$ianmackenzie$elm_3d_scene$Scene3d$Light$directional,
			$ianmackenzie$elm_3d_scene$Scene3d$Light$castsShadows(shadows),
			{
				ed: $ianmackenzie$elm_3d_scene$Scene3d$Light$colorTemperature(
					$ianmackenzie$elm_units$Temperature$kelvins(sunTemperature)),
				hb: A2(
					$ianmackenzie$elm_geometry$Direction3d$xyZ,
					$ianmackenzie$elm_units$Angle$degrees(38),
					$ianmackenzie$elm_units$Angle$degrees(-44)),
				ej: $ianmackenzie$elm_units$Illuminance$lux(sunLux)
			});
		return $ianmackenzie$elm_3d_scene$Scene3d$toWebGLEntities(
			{
				fc: st.a0 / st.ap,
				cx: st.cx,
				g5: $author$project$View$PondScene$clipDepth,
				hg: entities,
				hi: $ianmackenzie$elm_3d_scene$Scene3d$exposureValue(14.75),
				hJ: A3($ianmackenzie$elm_3d_scene$Scene3d$threeLights, sun, sky, bounce),
				$9: 1,
				ir: $ianmackenzie$elm_3d_scene$Scene3d$noToneMapping,
				iD: $ianmackenzie$elm_3d_scene$Scene3d$Light$daylight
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
var $author$project$View$Scene$Models$planted = F2(
	function (x, y) {
		return A3(
			$author$project$View$Scene$Shape$move,
			x,
			y,
			A2($author$project$View$Scene$Ground$height, x, y));
	});
var $author$project$View$Scene$Models$damFlowers = $author$project$View$Scene$Models$unshaded(
	A2(
		$elm$core$List$map,
		function (k) {
			var h = 0.24 + (0.1 * $author$project$View$Scene$Palette$hash(k * 3));
			var _v0 = _Utils_Tuple2(
				(-12) + (24 * $author$project$View$Scene$Palette$hash((k * 7) + 3)),
				(-7.05) - (0.75 * $author$project$View$Scene$Palette$hash((k * 11) + 8)));
			var x = _v0.a;
			var y = _v0.b;
			return A3(
				$author$project$View$Scene$Models$planted,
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
					return {V: nx, aw: ny, ax: nz, c4: u, c6: 0.15 + (0.8 * z), cq: (x * w) / 2, cr: (y * d) / 2, _: z * h};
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
var $author$project$View$Scene$Models$hutX = -9.6;
var $author$project$View$Scene$Models$hutY = 9.3;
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
var $author$project$View$Scene$Models$isWaterAt = F2(
	function (x, y) {
		return !_Utils_eq(
			$elm$core$Maybe$Nothing,
			A2(
				$elm$core$Maybe$andThen,
				$author$project$Domain$Pond$water,
				A2($author$project$Domain$Pond$cellAt, x, y)));
	});
var $author$project$View$Scene$Models$nearWater = function (t) {
	return A2(
		$elm$core$List$any,
		function (_v0) {
			var dx = _v0.a;
			var dy = _v0.b;
			return A2($author$project$View$Scene$Models$isWaterAt, t.cq + dx, t.cr + dy);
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
};
var $author$project$View$Scene$Models$reeds = A2(
	$elm$core$List$concatMap,
	function (t) {
		var _v0 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v0.a;
		var y = _v0.b;
		return A2(
			$elm$core$List$map,
			function (k) {
				var r = function (salt) {
					return $author$project$View$Scene$Palette$hash(((t.gx * 61) + (k * 5)) + salt);
				};
				var lean = 0.25 * (r(2) - 0.5);
				var h = 0.45 + (0.4 * r(1));
				return A3(
					$author$project$View$Scene$Models$planted,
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
			return (!t.eV) && ($author$project$View$Scene$Models$nearWater(t) && ((t.cr < 13) && ($author$project$View$Scene$Palette$hash(t.gx * 43) < 0.6)));
		},
		$author$project$Domain$Pond$allTiles));
var $author$project$View$Scene$Models$rocks = A2(
	$elm$core$List$concatMap,
	function (t) {
		var _v0 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v0.a;
		var y = _v0.b;
		return _List_fromArray(
			[
				A3(
				$author$project$View$Scene$Models$planted,
				(x + (0.3 * $author$project$View$Scene$Palette$hash(t.gx * 3))) - 0.1,
				y - 0.1,
				A2(
					$author$project$View$Scene$Shape$turn,
					$author$project$View$Scene$Palette$hash(t.gx) * 3,
					A4(
						$author$project$View$Scene$Shape$stretch,
						0.24,
						0.18,
						0.15,
						A3($author$project$View$Scene$Shape$ball, 6, 4, 8)))),
				A3(
				$author$project$View$Scene$Models$planted,
				x - 0.25,
				y + (0.25 * $author$project$View$Scene$Palette$hash(t.gx * 9)),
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
			return (!t.eV) && ($author$project$View$Scene$Models$nearWater(t) && ((t.cr < 13) && ($author$project$View$Scene$Palette$hash(t.gx * 47) > 0.66)));
		},
		$author$project$Domain$Pond$allTiles));
var $author$project$View$Scene$Models$alwaysThere = $elm$core$List$concat(
	_List_fromArray(
		[
			$elm$core$List$concat($author$project$View$Scene$Models$reeds),
			$elm$core$List$concat($author$project$View$Scene$Models$rocks),
			$author$project$View$Scene$Models$pier,
			$author$project$View$Scene$Models$damWorks,
			A3($author$project$View$Scene$Models$planted, $author$project$View$Scene$Models$hutX, $author$project$View$Scene$Models$hutY, $author$project$View$Scene$Models$hut)
		]));
var $author$project$View$Scene$Models$buildingShadows = $elm$core$List$concat(
	_List_fromArray(
		[
			A3(
			$author$project$View$Scene$Models$planted,
			$author$project$View$Scene$Models$hutX,
			$author$project$View$Scene$Models$hutY,
			A2(
				$author$project$View$Scene$Shape$turn,
				0.12,
				A2(
					$author$project$View$Scene$Shape$box,
					12,
					_Utils_Tuple3(1.9, 1.3, 0.8)))),
			A3(
			$author$project$View$Scene$Models$planted,
			$author$project$View$Scene$Models$hutX,
			$author$project$View$Scene$Models$hutY,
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
var $author$project$View$Scene$Models$bushes = A2(
	$elm$core$List$map,
	function (t) {
		var _v0 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v0.a;
		var y = _v0.b;
		return A3(
			$author$project$View$Scene$Models$planted,
			x,
			y,
			A2(
				$author$project$View$Scene$Models$bush,
				(!A2($elm$core$Basics$modBy, 2, t.gx)) ? 0 : 1,
				0.7 + (0.4 * $author$project$View$Scene$Palette$hash(t.gx * 67))));
	},
	A2(
		$elm$core$List$filter,
		function (t) {
			return (!t.eV) && ((t.cr < 13) && (($author$project$View$Scene$Palette$hash(t.gx * 59) < 0.35) && (!((t.cq < 3) && ($elm$core$Basics$abs(t.cr - 6) < 3)))));
		},
		$author$project$Domain$Pond$allTiles));
var $author$project$View$Scene$Shape$blade = F3(
	function (paint, w, _v0) {
		var x = _v0.a;
		var y = _v0.b;
		var z = _v0.c;
		var at = F4(
			function (px, py, pz, v) {
				return {
					V: 0,
					aw: -0.45,
					ax: 0.89,
					c4: $author$project$View$Scene$Palette$column(paint),
					c6: v,
					cq: px,
					cr: py,
					_: pz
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
var $author$project$View$Scene$Models$grass = A2(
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
		var clear = function () {
			var _v1 = A2(
				$author$project$Domain$Pond$cellAt,
				$elm$core$Basics$round(x + 11.5),
				$elm$core$Basics$round(7.5 - y));
			if (!_v1.$) {
				var cell = _v1.a;
				return ($author$project$Domain$Pond$tileAt(cell).eV !== 2) && (!((_Utils_cmp(y, -5.9) < 0) && (_Utils_cmp(y, -7.05) > 0)));
			} else {
				return (_Utils_cmp(y, -5.9) > 0) || (_Utils_cmp(y, -7.05) < 0);
			}
		}();
		return clear ? A3(
			$author$project$View$Scene$Models$planted,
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
var $author$project$View$Scene$Models$hidesHut = function (p) {
	return ($elm$core$Basics$abs(p.cq - $author$project$View$Scene$Models$hutX) < 2.1) && ((_Utils_cmp(p.cr, $author$project$View$Scene$Models$hutY + 1.4) < 0) && (_Utils_cmp(p.cr, $author$project$View$Scene$Models$hutY - 4) > 0));
};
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
var $author$project$View$Scene$Models$tree = F3(
	function (seed, x, y) {
		var size = 0.95 + (0.55 * $author$project$View$Scene$Palette$hash(seed * 73));
		var pick = $author$project$View$Scene$Palette$hash(seed * 71);
		return {
			d6: A3(
				$author$project$View$Scene$Models$planted,
				x,
				y,
				(pick < 0.3) ? $author$project$View$Scene$Models$conifer(size * 0.95) : A2($author$project$View$Scene$Models$bareTree, seed, size)),
			dm: size,
			eh: pick < 0.3,
			gx: seed,
			eT: A3(
				$author$project$View$Scene$Models$planted,
				x,
				y,
				(pick < 0.3) ? $author$project$View$Scene$Models$conifer(size * 0.95) : ((pick < 0.4) ? A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 3, size) : ((pick < 0.68) ? A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 0, size) : A4($author$project$View$Scene$Models$broadleaf, y > 15, seed, 1, size)))),
			cq: x,
			cr: y
		};
	});
var $author$project$View$Scene$Models$trees = A2(
	$elm$core$List$filter,
	A2($elm$core$Basics$composeR, $author$project$View$Scene$Models$hidesHut, $elm$core$Basics$not),
	A2(
		$elm$core$List$filterMap,
		function (t) {
			var hidesWater = A2(
				$elm$core$List$any,
				function (k) {
					return A2($author$project$View$Scene$Models$isWaterAt, t.cq, t.cr - k) || (A2($author$project$View$Scene$Models$isWaterAt, t.cq - 1, t.cr - k) || A2($author$project$View$Scene$Models$isWaterAt, t.cq + 1, t.cr - k));
				},
				A2($elm$core$List$range, 1, 3));
			var _v0 = $author$project$View$Scene$Ground$centerOf(t);
			var x = _v0.a;
			var y = _v0.b;
			return ((!t.eV) && ((t.cr < 12) && ((t.dZ === 1) && (($author$project$View$Scene$Palette$hash(t.gx * 3) < 0.62) && ((!hidesWater) && (!$author$project$View$Scene$Models$nearWater(t))))))) ? $elm$core$Maybe$Just(
				A3(
					$author$project$View$Scene$Models$tree,
					t.gx,
					x + (0.4 * ($author$project$View$Scene$Palette$hash(t.gx * 7) - 0.5)),
					y + (0.4 * ($author$project$View$Scene$Palette$hash(t.gx * 11) - 0.5)))) : $elm$core$Maybe$Nothing;
		},
		$author$project$Domain$Pond$allTiles));
var $author$project$View$Scene$Models$woods = function () {
	var spot = F2(
		function (k, _v0) {
			var x = _v0.a;
			var y = _v0.b;
			return A3(
				$author$project$View$Scene$Models$tree,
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
			return ($author$project$View$Scene$Palette$hash(p.gx * 19) < 0.86) && (!$author$project$View$Scene$Models$hidesHut(p));
		},
		A2(
			$elm$core$List$indexedMap,
			spot,
			_Utils_ap(north, sides)));
}();
var $author$project$View$Scene$Models$nearTrees = _Utils_ap(
	$author$project$View$Scene$Models$trees,
	A2(
		$elm$core$List$filter,
		function (p) {
			return (p.cr < 15) && ($elm$core$Basics$abs(p.cq) < 21);
		},
		$author$project$View$Scene$Models$woods));
var $ianmackenzie$elm_3d_scene$Scene3d$Types$EmptyShadow = {$: 0};
var $ianmackenzie$elm_3d_scene$Scene3d$Types$Shadow = F3(
	function (a, b, c) {
		return {$: 1, a: a, b: b, c: c};
	});
var $ianmackenzie$elm_geometry$Vector3d$scaleTo = F2(
	function (_v0, _v1) {
		var q = _v0;
		var v = _v1;
		var largestComponent = A2(
			$elm$core$Basics$max,
			$elm$core$Basics$abs(v.cq),
			A2(
				$elm$core$Basics$max,
				$elm$core$Basics$abs(v.cr),
				$elm$core$Basics$abs(v._)));
		if (!largestComponent) {
			return $ianmackenzie$elm_geometry$Vector3d$zero;
		} else {
			var scaledZ = v._ / largestComponent;
			var scaledY = v.cr / largestComponent;
			var scaledX = v.cq / largestComponent;
			var scaledLength = $elm$core$Basics$sqrt(((scaledX * scaledX) + (scaledY * scaledY)) + (scaledZ * scaledZ));
			return {cq: (q * scaledX) / scaledLength, cr: (q * scaledY) / scaledLength, _: (q * scaledZ) / scaledLength};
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
			hV: faceNormal,
			h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p1)
		};
		var sv2 = {
			hV: faceNormal,
			h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p2)
		};
		var sv3 = {
			hV: faceNormal,
			h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p3)
		};
		return A2(
			$elm$core$List$cons,
			sv1,
			A2(
				$elm$core$List$cons,
				sv2,
				A2($elm$core$List$cons, sv3, accumulated)));
	});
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
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$indexed = F2(
	function (vertices_, faceIndices_) {
		var numVertices = $elm$core$Array$length(vertices_);
		var validIndices = function (_v0) {
			var i = _v0.a;
			var j = _v0.b;
			var k = _v0.c;
			return ((i >= 0) && (_Utils_cmp(i, numVertices) < 0)) && (((j >= 0) && (_Utils_cmp(j, numVertices) < 0)) && ((k >= 0) && (_Utils_cmp(k, numVertices) < 0)));
		};
		return A2($elm$core$List$all, validIndices, faceIndices_) ? {L: faceIndices_, a$: vertices_} : {
			L: A2($elm$core$List$filter, validIndices, faceIndices_),
			a$: vertices_
		};
	});
var $ianmackenzie$elm_3d_scene$Scene3d$Mesh$edgeKey = F2(
	function (firstPoint, secondPoint) {
		var p2 = $ianmackenzie$elm_geometry$Point3d$toMeters(secondPoint);
		var p1 = $ianmackenzie$elm_geometry$Point3d$toMeters(firstPoint);
		return _Utils_Tuple2(
			_Utils_Tuple3(p1.cq, p1.cr, p1._),
			_Utils_Tuple3(p2.cq, p2.cr, p2._));
	});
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
				hV: $ianmackenzie$elm_3d_scene$Scene3d$Mesh$zeroVec3,
				h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p2)
			};
			var v1 = {
				hV: $ianmackenzie$elm_3d_scene$Scene3d$Mesh$zeroVec3,
				h9: $ianmackenzie$elm_geometry_linear_algebra_interop$Geometry$Interop$LinearAlgebra$Point3d$toVec3(p1)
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
					return $.h9;
				},
				triangularMesh);
		case 5:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.h9;
				},
				triangularMesh);
		case 6:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.h9;
				},
				triangularMesh);
		case 7:
			var boundingBox = mesh.a;
			var triangularMesh = mesh.b;
			return A3(
				$ianmackenzie$elm_3d_scene$Scene3d$Mesh$shadowImpl,
				boundingBox,
				function ($) {
					return $.h9;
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
var $author$project$View$Scene$Models$scenery = {
	fe: $author$project$View$Scene$Shape$mesh(
		_Utils_ap(
			A2(
				$elm$core$List$concatMap,
				function ($) {
					return $.eT;
				},
				_Utils_ap($author$project$View$Scene$Models$trees, $author$project$View$Scene$Models$woods)),
			_Utils_ap(
				$author$project$View$Scene$Models$grass,
				_Utils_ap(
					$elm$core$List$concat($author$project$View$Scene$Models$bushes),
					$author$project$View$Scene$Models$alwaysThere)))),
	$8: $elm$core$Maybe$Just(
		$author$project$View$Scene$Shape$shadow(
			_Utils_ap(
				$author$project$View$Scene$Models$buildingShadows,
				A2(
					$elm$core$List$concatMap,
					function (p) {
						return A3(
							$author$project$View$Scene$Models$planted,
							p.cq,
							p.cr,
							A2(
								$author$project$View$Scene$Shape$grow,
								p.dm,
								A4(
									$author$project$View$Scene$Shape$move,
									0,
									0,
									1.3,
									A4(
										$author$project$View$Scene$Shape$stretch,
										0.68,
										0.68,
										0.62,
										A3($author$project$View$Scene$Shape$ball, 7, 4, 0)))));
					},
					$author$project$View$Scene$Models$nearTrees))))
};
var $author$project$View$Scene$Models$rice = function (h) {
	return $author$project$View$Scene$Models$unshaded(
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
						return A3(
							$author$project$View$Scene$Models$planted,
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
					},
					A2($elm$core$List$range, 0, 329));
			},
			A2($elm$core$List$range, -1, 7)));
};
var $author$project$View$PondScene$seedlings = $author$project$View$Scene$Models$rice(0.2);
var $author$project$View$PondScene$stubble = $author$project$View$Scene$Models$rice(0.1);
var $author$project$View$PondScene$tallRice = $author$project$View$Scene$Models$rice(0.5);
var $author$project$View$Scene$Models$winterScenery = {
	fe: $author$project$View$Scene$Shape$mesh(
		_Utils_ap(
			A2(
				$elm$core$List$concatMap,
				function ($) {
					return $.d6;
				},
				_Utils_ap($author$project$View$Scene$Models$trees, $author$project$View$Scene$Models$woods)),
			$author$project$View$Scene$Models$alwaysThere)),
	$8: $elm$core$Maybe$Just(
		$author$project$View$Scene$Shape$shadow(
			_Utils_ap(
				$author$project$View$Scene$Models$buildingShadows,
				A2(
					$elm$core$List$concatMap,
					function (p) {
						return A3(
							$author$project$View$Scene$Models$planted,
							p.cq,
							p.cr,
							A2(
								$author$project$View$Scene$Shape$grow,
								p.dm,
								p.eh ? A4(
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
									_Utils_Tuple3(0, 0, 1.7))));
					},
					$author$project$View$Scene$Models$nearTrees))))
};
var $author$project$View$PondScene$seasonal = function (season) {
	switch (season) {
		case 0:
			return _List_fromArray(
				[$author$project$View$Scene$Models$scenery, $author$project$View$Scene$Models$damFlowers, $author$project$View$PondScene$seedlings]);
		case 1:
			return _List_fromArray(
				[$author$project$View$Scene$Models$scenery, $author$project$View$Scene$Models$damFlowers, $author$project$View$PondScene$tallRice]);
		case 2:
			return _List_fromArray(
				[$author$project$View$Scene$Models$scenery, $author$project$View$Scene$Models$damFlowers, $author$project$View$PondScene$tallRice]);
		default:
			return _List_fromArray(
				[$author$project$View$Scene$Models$winterScenery, $author$project$View$PondScene$stubble]);
	}
};
var $elm_explorations$webgl$WebGL$Internal$Stencil = function (a) {
	return {$: 2, a: a};
};
var $elm_explorations$webgl$WebGL$stencil = $elm_explorations$webgl$WebGL$Internal$Stencil;
var $author$project$View$Scene$Water$surfaceFragment = {
	src: '\n        precision highp float;\n        uniform vec3 eye;\n        uniform float skin;\n        uniform float murk;\n        uniform float time;\n        uniform vec3 skyLow;\n        uniform vec3 skyHigh;\n        uniform vec3 trees;\n        varying vec3 spot;\n        varying float below;\n\n        float hash(vec2 p) {\n            p = fract(p * vec2(123.34, 345.45));\n            p += dot(p, p + 34.345);\n            return fract(p.x * p.y);\n        }\n\n        float noise(vec2 p) {\n            vec2 i = floor(p);\n            vec2 f = fract(p);\n            f = f * f * (3.0 - 2.0 * f);\n            return mix(\n                mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),\n                mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),\n                f.y);\n        }\n\n        float waves(vec2 p) {\n            return noise(p * 1.6 + vec2(time * 0.22, time * 0.13)) * 0.6\n                + noise(p * 3.7 - vec2(time * 0.31, -time * 0.2)) * 0.3\n                + noise(p * 8.0 + vec2(-time * 0.5, time * 0.6)) * 0.1;\n        }\n\n        void main() {\n            if (below < 0.0) { discard; }\n\n            vec2 p = spot.xy;\n            float e = 0.07;\n            float w = waves(p);\n            vec2 slope = vec2(waves(p + vec2(e, 0.0)) - w, waves(p + vec2(0.0, e)) - w) / e;\n            vec3 n = normalize(vec3(-slope * 0.1, 1.0));\n            vec3 toEye = normalize(eye - spot);\n            vec3 r = reflect(-toEye, n);\n\n            // 水の色：深いほど青緑、濁るほど泥色で底が見えなくなる\n            float deep = 1.0 - exp(-below * 1.3);\n            vec3 clean = mix(vec3(0.30, 0.80, 0.74), vec3(0.02, 0.30, 0.46), deep);\n            vec3 muddy = mix(vec3(0.60, 0.56, 0.28), vec3(0.24, 0.34, 0.20), deep);\n            vec3 body = mix(clean, muddy, murk);\n            float cover = clamp(1.0 - exp(-below * (1.4 + 1.8 * murk)), 0.15, 0.92);\n\n            // 底に揺れる光の網\n            float net = 1.0 - abs(noise(p * 2.6 + slope * 0.15 + time * 0.25) * 2.0 - 1.0);\n            net *= 1.0 - abs(noise(p * 3.1 - time * 0.2 + 7.0) * 2.0 - 1.0);\n            float caustic = pow(net, 4.0) * exp(-below * 1.4) * (1.0 - murk) * 0.55;\n\n            if (skin < 0.5) {\n                gl_FragColor = vec4(min(body * cover + vec3(1.0, 0.97, 0.86) * caustic, vec3(1.0)), cover);\n                return;\n            }\n\n            // 空・雲・奥の林の映り込み\n            float fresnel = 0.1 + 0.9 * pow(1.0 - max(dot(n, toEye), 0.0), 3.0);\n            vec3 sky = mix(skyLow, skyHigh, clamp(r.z * 1.15 - 0.1, 0.0, 1.0));\n            vec2 c = p * 0.17 + r.xy * 1.1 + vec2(time * 0.012, 0.0);\n            float cloud = smoothstep(0.5, 0.78, noise(c) * 0.65 + noise(c * 2.7) * 0.35);\n            sky = mix(sky, vec3(1.0), cloud * 0.8);\n            float shade = smoothstep(4.2, 7.6, p.y + slope.y * 0.5 + (noise(p * 1.1) - 0.5) * 1.6);\n            sky = mix(sky, trees, shade * 0.8);\n            float mirror = clamp(fresnel * 1.0 + cloud * 0.08 + shade * 0.16, 0.0, 0.6);\n\n            // 日の光のきらめき\n            float glint = pow(max(dot(r, normalize(vec3(-0.35, 0.62, 0.72))), 0.0), 220.0);\n            float sparkle = step(0.992, noise(p * 9.0 + slope * 0.6 + time * 0.7)) * (1.0 - shade);\n\n            // 岸の白い波\n            float lap = below + (noise(p * 5.0 + time * 0.35) - 0.5) * 0.07 + sin(time * 1.1 + p.x * 1.7 + p.y) * 0.012;\n            float foam = smoothstep(0.05, 0.015, lap) * 0.5;\n\n            // 泳ぐものにかかる薄い水の色\n            float veil = mix(0.12, 0.3, murk) * smoothstep(0.0, 0.25, below);\n            vec3 color = body * veil;\n            float alpha = veil;\n            color = color * (1.0 - mirror) + sky * mirror;\n            alpha = alpha * (1.0 - mirror) + mirror;\n            color = color * (1.0 - foam) + vec3(foam);\n            alpha = alpha * (1.0 - foam) + foam;\n            color += vec3(1.0, 0.97, 0.86) * (glint * 0.4 + sparkle * 0.35);\n            gl_FragColor = vec4(min(color, vec3(1.0)), clamp(alpha, 0.0, 1.0));\n        }\n    ',
	attributes: {},
	uniforms: {eye: 'hj', murk: 'hQ', skin: 'gB', skyHigh: 'gC', skyLow: 'gD', time: 'ip', trees: 'gM'}
};
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$mapVertices = F2(
	function (_function, _v0) {
		var mesh = _v0;
		return {
			L: mesh.L,
			a$: A2($elm$core$Array$map, _function, mesh.a$)
		};
	});
var $ianmackenzie$elm_triangular_mesh$TriangularMesh$empty = {L: _List_Nil, a$: $elm$core$Array$empty};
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
			L: A6($ianmackenzie$elm_triangular_mesh$TriangularMesh$gridFaceIndices, uSteps, uVertices, vVertices, uSteps - 1, vSteps - 1, _List_Nil),
			a$: A2(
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
		var ny = $elm$core$Basics$round((area.hW - area.ih) / $author$project$View$Scene$Ground$step);
		var nx = $elm$core$Basics$round((area.he - area.iC) / $author$project$View$Scene$Ground$step);
		return A3(
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$grid,
			nx,
			ny,
			F2(
				function (u, v) {
					return A2(vertex, area.iC + (u * (area.he - area.iC)), area.ih + (v * (area.hW - area.ih)));
				}));
	});
var $author$project$View$Scene$Ground$waterVertices = A2(
	$author$project$View$Scene$Ground$grid,
	F2(
		function (x, y) {
			return {
				ht: A2($author$project$View$Scene$Ground$height, x, y),
				cq: x,
				cr: y
			};
		}),
	{he: 12.8, hW: 9, ih: -6.6, iC: -12.8});
var $author$project$View$Scene$Water$surfaceMesh = $elm_explorations$webgl$WebGL$triangles(
	$ianmackenzie$elm_triangular_mesh$TriangularMesh$faceVertices(
		A2(
			$ianmackenzie$elm_triangular_mesh$TriangularMesh$mapVertices,
			function (p) {
				return {
					h9: A3($elm_explorations$linear_algebra$Math$Vector3$vec3, p.cq, p.cr, p.ht)
				};
			},
			$author$project$View$Scene$Ground$waterVertices)));
var $author$project$View$Scene$Water$surfaceVertex = {
	src: '\n        precision highp float;\n        attribute vec3 position;\n        uniform mat4 view;\n        uniform float level;\n        varying vec3 spot;\n        varying float below;\n\n        void main() {\n            spot = vec3(position.xy, level);\n            below = level - position.z;\n            gl_Position = view * vec4(spot, 1.0);\n        }\n    ',
	attributes: {position: 'h9'},
	uniforms: {level: 'aS', view: 'iB'}
};
var $author$project$View$Scene$Water$surface = F2(
	function (layer, _v0) {
		var view = _v0.iB;
		var eye = _v0.hj;
		var level = _v0.aS;
		var murk = _v0.hQ;
		var time = _v0.ip;
		var season = _v0.cY;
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
			$author$project$View$Scene$Water$surfaceMesh,
			{
				hj: eye,
				aS: level,
				hQ: murk,
				gB: function () {
					if (!layer) {
						return 0;
					} else {
						return 1;
					}
				}(),
				gC: skyHigh,
				gD: skyLow,
				ip: time,
				gM: trees,
				iB: view
			});
	});
var $author$project$View$Scene$Ground$terrain = $ianmackenzie$elm_3d_scene$Scene3d$Mesh$texturedFaces(
	A2(
		$author$project$View$Scene$Ground$grid,
		F2(
			function (x, y) {
				var d = 0.2;
				return {
					hV: $ianmackenzie$elm_geometry$Vector3d$normalize(
						A3(
							$ianmackenzie$elm_geometry$Vector3d$unitless,
							(A2($author$project$View$Scene$Ground$height, x - d, y) - A2($author$project$View$Scene$Ground$height, x + d, y)) / (2 * d),
							(A2($author$project$View$Scene$Ground$height, x, y - d) - A2($author$project$View$Scene$Ground$height, x, y + d)) / (2 * d),
							1)),
					h9: A3(
						$ianmackenzie$elm_geometry$Point3d$meters,
						x,
						y,
						A2($author$project$View$Scene$Ground$height, x, y)),
					iy: _Utils_Tuple2((x - $author$project$View$Scene$Ground$extent.iC) / ($author$project$View$Scene$Ground$extent.he - $author$project$View$Scene$Ground$extent.iC), (y - $author$project$View$Scene$Ground$extent.ih) / ($author$project$View$Scene$Ground$extent.hW - $author$project$View$Scene$Ground$extent.ih))
				};
			}),
		$author$project$View$Scene$Ground$extent));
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
			fe: $author$project$View$Scene$Shape$mesh(
				$elm$core$List$concat(parts)),
			$8: $elm$core$Maybe$Just(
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
			config.k,
			$elm$core$Maybe$Just(
				$author$project$View$PondScene$CarryTrap(c)));
		var t = lifted ? $author$project$Domain$Pond$tileAt(
			A2(
				$elm$core$Maybe$withDefault,
				$author$project$Domain$Pond$cellOf(c),
				config.aq)) : $author$project$Domain$Pond$waterTile(c);
		var _v1 = $author$project$View$Scene$Ground$centerOf(t);
		var x = _v1.a;
		var y = _v1.b;
		return A3(
			$author$project$View$PondScene$place,
			frame,
			model,
			{
				s: (0.5 * ($author$project$View$Scene$Palette$hash(t.gx * 13) - 0.5)) + (0.05 * $elm$core$Basics$sin((frame.ip * 0.8) + x)),
				Z: 1.05,
				cq: x,
				cr: y,
				_: (A4($author$project$View$PondScene$swimZ, frame, 0.3, x, y) + (0.015 * $elm$core$Basics$sin(((frame.ip * 1.4) + (x * 3)) + y))) + (lifted ? 0.5 : 0)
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
var $author$project$View$Scene$Models$tubSpots = _List_fromArray(
	[
		_Utils_Tuple2(4.3, -6.95),
		_Utils_Tuple2(5.5, -7.05),
		_Utils_Tuple2(8.7, -6.95),
		_Utils_Tuple2(11.6, -7.0),
		_Utils_Tuple2(7.1, -7.05)
	]);
var $author$project$View$PondScene$tubs = F2(
	function (frame, world) {
		return A2(
			$elm$core$List$map,
			function (_v0) {
				var x = _v0.a;
				var y = _v0.b;
				return A3(
					$author$project$View$PondScene$place,
					frame,
					$author$project$View$Scene$Models$tub,
					{
						s: 0,
						Z: 1,
						cq: x,
						cr: y,
						_: A2($author$project$View$Scene$Ground$height, x, y)
					});
			},
			A2(
				$elm$core$List$take,
				A2(
					$author$project$Domain$World$boughtCount,
					$author$project$Domain$Shop$Goods(2),
					world),
				$author$project$View$Scene$Models$tubSpots));
	});
var $author$project$Domain$Water$turbidity = function (_v0) {
	var c = _v0;
	return c.be;
};
var $author$project$Domain$World$turbidity = function (w) {
	return $author$project$Domain$Water$turbidity(w.aN);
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
		var n = world.ac.e2;
		var gap = A2(
			$elm$core$Basics$min,
			1.5,
			20 / A2($elm$core$Basics$max, 1, n - 1));
		return A2(
			$elm$core$List$map,
			function (k) {
				var y = (-7.75) + (0.3 * ($author$project$View$Scene$Palette$hash(k * 7) - 0.5));
				var x = ((-10.4) + (gap * k)) + (0.25 * ($author$project$View$Scene$Palette$hash(k * 5) - 0.5));
				return A3(
					$author$project$View$PondScene$place,
					frame,
					$author$project$View$PondScene$someone(k),
					{
						s: (-($elm$core$Basics$pi / 2)) + (0.9 * $elm$core$Basics$sin((frame.ip * 0.35) + (k * 1.7))),
						Z: 1,
						cq: x,
						cr: y,
						_: A2($author$project$View$Scene$Ground$height, x, y) + (0.05 * A2(
							$elm$core$Basics$pow,
							A2(
								$elm$core$Basics$max,
								0,
								$elm$core$Basics$sin((frame.ip * 2.6) + (k * 2.1))),
							6))
					});
			},
			A2($elm$core$List$range, 0, n - 1));
	});
var $author$project$View$PondScene$heart = function () {
	var centers = A2(
		$elm$core$List$map,
		A2($elm$core$Basics$composeR, $author$project$Domain$Pond$waterTile, $author$project$View$Scene$Ground$centerOf),
		$author$project$Domain$Pond$waterCells);
	var n = $elm$core$List$length(centers);
	return {
		cq: $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Tuple$first, centers)) / n,
		cr: $elm$core$List$sum(
			A2($elm$core$List$map, $elm$core$Tuple$second, centers)) / n
	};
}();
var $author$project$View$PondScene$loopSteps = 48;
var $author$project$View$PondScene$loop = function () {
	var rim = function (k) {
		var a = ((2 * $elm$core$Basics$pi) * k) / $author$project$View$PondScene$loopSteps;
		var far = function (r) {
			far:
			while (true) {
				if ((r > 14) || (_Utils_cmp(
					A2(
						$author$project$View$Scene$Ground$height,
						$author$project$View$PondScene$heart.cq + (r * $elm$core$Basics$cos(a)),
						$author$project$View$PondScene$heart.cr + (r * $elm$core$Basics$sin(a))),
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
}();
var $author$project$View$PondScene$onLoop = function (turn) {
	var t = (-turn) * $author$project$View$PondScene$loopSteps;
	var radius = function (k) {
		return A2(
			$elm$core$Maybe$withDefault,
			1,
			A2(
				$elm$core$Array$get,
				A2($elm$core$Basics$modBy, $author$project$View$PondScene$loopSteps, k),
				$author$project$View$PondScene$loop));
	};
	var i = $elm$core$Basics$floor(t);
	var r = radius(i) + ((radius(i + 1) - radius(i)) * (t - i));
	var a = ((-2) * $elm$core$Basics$pi) * turn;
	return _Utils_Tuple2(
		$author$project$View$PondScene$heart.cq + (r * $elm$core$Basics$cos(a)),
		$author$project$View$PondScene$heart.cr + (r * $elm$core$Basics$sin(a)));
};
var $author$project$View$PondScene$walker = F2(
	function (frame, world) {
		if (($author$project$Domain$WaterDict$size(world.iv) > 0) && $author$project$Domain$World$trapsWorking(world)) {
			var turn = frame.ip / 45;
			var _v0 = $author$project$View$PondScene$onLoop(turn);
			var x = _v0.a;
			var y = _v0.b;
			var _v1 = $author$project$View$PondScene$onLoop(turn + 0.004);
			var nextX = _v1.a;
			var nextY = _v1.b;
			return _List_fromArray(
				[
					A3(
					$author$project$View$PondScene$place,
					frame,
					$author$project$View$PondScene$someone(1),
					{
						s: A2($elm$core$Basics$atan2, nextY - y, nextX - x),
						Z: 1.1,
						cq: x,
						cr: y,
						_: A4($author$project$View$PondScene$swimZ, frame, 0.36, x, y) + (0.04 * $elm$core$Basics$abs(
							$elm$core$Basics$sin(frame.ip * 5)))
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
		var viewpoint = scene.cj;
		var unit = $author$project$View$PondScene$units(world);
		var time = scene.ip;
		var look = scene.hK;
		var frame = {
			aS: $author$project$View$Scene$Ground$levelAt(
				$author$project$Domain$World$drawdownNow(world)),
			hK: look,
			dJ: $author$project$Domain$Calendar$daysElapsed(world.g7) + config.g8,
			cY: $author$project$Domain$Calendar$season(world.g7),
			cj: viewpoint,
			ip: time
		};
		var water = function (layer) {
			return A2(
				$author$project$View$Scene$Water$surface,
				layer,
				{
					hj: $elm_explorations$linear_algebra$Math$Vector3$fromRecord(
						$ianmackenzie$elm_geometry$Point3d$toMeters(
							$ianmackenzie$elm_3d_camera$Camera3d$eyePoint(viewpoint.cx))),
					aS: frame.aS,
					hQ: A3(
						$elm$core$Basics$clamp,
						0,
						1,
						$author$project$Domain$World$turbidity(world)),
					cY: frame.cY,
					ip: time,
					iB: viewpoint.ba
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
							$ianmackenzie$elm_3d_scene$Scene3d$Material$texturedMatte(look.ht),
							$author$project$View$Scene$Ground$terrain),
						A2(
							$elm$core$List$map,
							function (m) {
								return A3(
									$author$project$View$PondScene$place,
									frame,
									m,
									{s: 0, Z: 1, cq: 0, cr: 0, _: 0});
							},
							$author$project$View$PondScene$seasonal(frame.cY)))),
					$author$project$Domain$World$trapsWorking(world) ? A2(
					$elm$core$List$map,
					A2($author$project$View$PondScene$trap, frame, config),
					$author$project$Domain$WaterDict$toList(world.iv)) : _List_Nil,
					A3($author$project$View$PondScene$fences, frame, config, world),
					A2($author$project$View$PondScene$tubs, frame, world),
					A2($author$project$View$PondScene$volunteers, frame, world),
					A2($author$project$View$PondScene$walker, frame, world)
				]));
		var drifting = function () {
			var _v0 = frame.cY;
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
					$author$project$View$PondScene$seasonClass(frame.cY))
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
									$elm$html$Html$Attributes$width(viewpoint.dP.a),
									$elm$html$Html$Attributes$height(viewpoint.dP.b),
									$elm$html$Html$Attributes$class('scene-canvas')
								]),
							$elm$core$List$concat(
								_List_fromArray(
									[
										A4($author$project$View$PondScene$render, viewpoint, frame.cY, true, entities),
										_List_fromArray(
										[
											water(0)
										]),
										A4($author$project$View$PondScene$render, viewpoint, frame.cY, false, creatures),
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
	var config = {k: model.k, g8: model.bi, aq: model.aq, hY: $author$project$Main$ClickCell, hZ: $author$project$Main$HoverCell, h$: $author$project$Main$PressCell, h0: $author$project$Main$DropOnCell, h2: $author$project$Main$CancelDrag, h3: $author$project$Main$TouchEndAt, h4: $author$project$Main$TouchMoveTo, h5: $author$project$Main$TouchStartCell, aA: model.aA};
	var _v0 = _Utils_Tuple2(
		$author$project$Main$currentLook(model),
		model.bq);
	if (!_v0.a.$) {
		var look = _v0.a.a;
		return A3(
			$author$project$View$PondScene$view,
			{hK: look, cj: model.cj, ip: model.cX},
			config,
			model.f);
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
var $author$project$Main$StartGame = {$: 0};
var $elm$html$Html$h1 = _VirtualDom_node('h1');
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
							$elm$html$Html$text('地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえるほど「スキルポイント」と地域の「応援」が集まります。どんな力を伸ばすかは、あなた次第です。')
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
									$elm$html$Html$text('💛 「応援」で、水草の囲いを作ったり、釣り大会を開いたりする')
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
									$elm$html$Html$text('🏁 生態系の回復、または根絶でクリア')
								]))
						])),
					A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('start'),
							$elm$html$Html$Events$onClick($author$project$Main$StartGame)
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('はじめる')
						]))
				]))
		]));
var $author$project$Main$toastView = function (model) {
	var _v0 = model.K;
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
					$elm$html$Html$text(t.O)
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$PeekWare = function (a) {
	return {$: 14, a: a};
};
var $author$project$Main$PressWare = function (a) {
	return {$: 15, a: a};
};
var $author$project$Domain$Shop$People = 0;
var $author$project$Domain$Shop$Recovery = 1;
var $author$project$Domain$Shop$kind = function (ware) {
	if (ware.$ === 1) {
		return 1;
	} else {
		var goods = ware.a;
		switch (goods) {
			case 0:
				return 0;
			case 1:
				return 0;
			default:
				return 1;
		}
	}
};
var $author$project$Main$kindClass = function (ware) {
	var _v0 = $author$project$Domain$Shop$kind(ware);
	if (!_v0) {
		return 'kind-crew';
	} else {
		return 'kind-recovery';
	}
};
var $author$project$Domain$Shop$label = function (ware) {
	if (ware.$ === 1) {
		return '水草の囲い';
	} else {
		var goods = ware.a;
		switch (goods) {
			case 0:
				return '釣り大会';
			case 1:
				return 'コイの放流';
			default:
				return '避難ビオトープ';
		}
	}
};
var $author$project$Main$onMouse = F2(
	function (event, msg) {
		return A2(
			$elm$html$Html$Events$on,
			event,
			A2(
				$elm$json$Json$Decode$andThen,
				function (kind) {
					return (kind === 'mouse') ? $elm$json$Json$Decode$succeed(msg) : $elm$json$Json$Decode$fail('マウスではない');
				},
				A2($elm$json$Json$Decode$field, 'pointerType', $elm$json$Json$Decode$string)));
	});
var $author$project$Main$shelfView = function (model) {
	var w = model.f;
	var item = function (ware) {
		var price = A2($author$project$Domain$World$priceOf, ware, w);
		var blocked = !_Utils_eq(
			A2($author$project$Domain$World$obstacle, ware, w),
			$elm$core$Maybe$Nothing);
		return A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$classList(
					_List_fromArray(
						[
							_Utils_Tuple2('ware', true),
							_Utils_Tuple2(
							$author$project$Main$kindClass(ware),
							true),
							_Utils_Tuple2('blocked', blocked),
							_Utils_Tuple2(
							'peeked',
							_Utils_eq(
								model.al,
								$elm$core$Maybe$Just(ware)))
						])),
					$elm$html$Html$Events$onClick(
					$author$project$Main$PressWare(ware)),
					A2(
					$author$project$Main$onMouse,
					'pointerenter',
					$author$project$Main$PeekWare(
						$elm$core$Maybe$Just(ware))),
					A2(
					$author$project$Main$onMouse,
					'pointerleave',
					$author$project$Main$PeekWare($elm$core$Maybe$Nothing))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-icon')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$Domain$Shop$icon(ware))
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-name')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$Domain$Shop$label(ware))
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-price')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							'💛 ' + $author$project$Main$int(price))
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-progress'),
							A2(
							$elm$html$Html$Attributes$style,
							'width',
							$author$project$Main$pct(w.bd / price))
						]),
					_List_Nil)
				]));
	};
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('shelf')
			]),
		_Utils_ap(
			A2(
				$elm$core$List$map,
				item,
				$author$project$Domain$World$shelf(w)),
			$elm$core$List$isEmpty(w.bp) ? _List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('shelf-note')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('🌳 スキルを習得すると、ここに並ぶ品が増えます')
						]))
				]) : _List_Nil));
};
var $author$project$Main$supportView = function (w) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('support'),
				$elm$html$Html$Attributes$title('ザリガニを1匹捕まえると、応援が1つ集まります。池の回復は、水草・在来の生きもの・水の澄み具合が戻った度合いです')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('support-total')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('💛 応援 '),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('num')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								$elm$core$String$fromInt(
									$elm$core$Basics$floor(w.bd)))
							]))
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('support-recovery')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('🌿 池の回復 '),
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
					]))
			]));
};
var $author$project$Main$treeButton = function (w) {
	var to = $author$project$Domain$Skill$caughtFor(
		$author$project$Domain$World$pointsEarned(w) + 1);
	var ready = A2(
		$elm$core$List$any,
		function (s) {
			return _Utils_eq(
				A2($author$project$Domain$World$learnable, s, w),
				$elm$core$Result$Ok(0));
		},
		$author$project$Domain$Skill$all);
	var left = $author$project$Domain$World$pointsLeft(w);
	var from = $author$project$Domain$Skill$caughtFor(
		$author$project$Domain$World$pointsEarned(w));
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
							($author$project$Domain$World$totalCaught(w) - from) / (to - from)))
					]),
				_List_Nil)
			]));
};
var $author$project$Main$buyVerb = function (ware) {
	if (ware.$ === 1) {
		return '場所を選びます';
	} else {
		switch (ware.a) {
			case 0:
				var _v1 = ware.a;
				return '開きます';
			case 1:
				var _v2 = ware.a;
				return '放流します';
			default:
				return 'そろえます';
		}
	}
};
var $author$project$Domain$Shop$description = function (ware) {
	if (ware.$ === 1) {
		return '浅場の2×2マスを、ザリガニが入れない目の細かいネットで囲い、中に水草の苗を植える（水草の被度＋25%）。囲わずに植えると食べられ、囲うだけでは芽生えにくいので、いっしょに行う。あとからドラッグで動かせる。';
	} else {
		var goods = ware.a;
		switch (goods) {
			case 0:
				return '今すぐ開く。' + ($author$project$Domain$Management$methodDescription($author$project$Domain$Management$Derby) + '30匹以上釣れると、年に1度、参加者が1人協力者に加わる。開いたあとは、次の準備に日数がかかる。');
			case 1:
				return 'コイを3匹放す。稚ザリを食べるのでザリガニは減るが、コイ自身も国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。安くて手軽だが、在来生物の回復にはかえって遠回りになる。';
			default:
				return '池のそばに水草を植えた容器を置き、ザリガニを抑えきれない間の避難先にする。春〜夏に、ヤゴとミズカマキリが少しずつ増える。';
		}
	}
};
var $author$project$Domain$Shop$evidence = function (ware) {
	if (ware.$ === 1) {
		return $elm$core$Maybe$Just('オランダの湖の実験では、囲いの中に植えた水草が育ち、囲っただけの所では6週間たっても芽生えませんでした。');
	} else {
		if (ware.a === 2) {
			var _v1 = ware.a;
			return $elm$core$Maybe$Just('環境省の手引きに、池の隣の容器をトンボ類が使った例があります。どれだけ増えるかは分かっていません。');
		} else {
			return $elm$core$Maybe$Nothing;
		}
	}
};
var $author$project$Main$wareCard = function (model) {
	var _v0 = model.al;
	if (!_v0.$) {
		var ware = _v0.a;
		var w = model.f;
		var count = A2($author$project$Domain$World$boughtCount, ware, w);
		var owned = function () {
			var _v3 = _Utils_Tuple2(
				ware,
				$author$project$Domain$Shop$limit(ware));
			if (!_v3.b.$) {
				var most = _v3.b.a;
				return $elm$core$String$fromInt(count) + (' / ' + $elm$core$String$fromInt(most));
			} else {
				if ((!_v3.a.$) && (_v3.a.a === 1)) {
					var _v4 = _v3.a.a;
					return 'いま ' + ($elm$core$String$fromInt(w.ec) + '匹');
				} else {
					return '';
				}
			}
		}();
		return A2(
			$elm$core$List$member,
			ware,
			$author$project$Domain$World$shelf(w)) ? A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('ware-card'),
					$elm$html$Html$Attributes$class(
					$author$project$Main$kindClass(ware))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-card-head')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('ware-card-name')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$author$project$Domain$Shop$icon(ware) + (' ' + $author$project$Domain$Shop$label(ware)))
								])),
							A2(
							$elm$html$Html$span,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('ware-card-owned')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(owned)
								]))
						])),
					A2(
					$elm$html$Html$p,
					_List_Nil,
					_List_fromArray(
						[
							$elm$html$Html$text(
							$author$project$Domain$Shop$description(ware))
						])),
					function () {
					var _v1 = $author$project$Domain$Shop$evidence(ware);
					if (!_v1.$) {
						var why = _v1.a;
						return A2(
							$elm$html$Html$p,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('ware-evidence')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('📖 ' + why)
								]));
					} else {
						return $elm$html$Html$text('');
					}
				}(),
					A2(
					$elm$html$Html$p,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('ware-action')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							function () {
								var _v2 = A2($author$project$Domain$World$obstacle, ware, w);
								if (!_v2.$) {
									var refusal = _v2.a;
									return $author$project$Domain$Management$refusalText(refusal);
								} else {
									return '押すと、応援 ' + ($author$project$Main$int(
										A2($author$project$Domain$World$priceOf, ware, w)) + (' で' + $author$project$Main$buyVerb(ware)));
								}
							}())
						]))
				])) : $elm$html$Html$text('');
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$toolbar = function (model) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('toolbar')
			]),
		_List_fromArray(
			[
				$author$project$Main$supportView(model.f),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel-buttons')
					]),
				_List_fromArray(
					[
						$author$project$Main$treeButton(model.f),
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
					])),
				$author$project$Main$shelfView(model),
				$author$project$Main$wareCard(model)
			]));
};
var $author$project$Main$view = function (model) {
	var _v0 = model.bc;
	if (!_v0) {
		return $author$project$Main$titleScreen;
	} else {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class(
					'game ' + $author$project$Main$layoutClass(model.cM))
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('stage'),
							A2(
							$elm$html$Html$Attributes$style,
							'height',
							(model.cM === 2) ? ($elm$core$String$fromFloat(
								$author$project$Main$tallPondHeight(model.bl)) + 'px') : '100%')
						]),
					_List_fromArray(
						[
							$author$project$Main$pond(model),
							$author$project$Main$placingView(model),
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
									$elm$html$Html$Attributes$class('top-left')
								]),
							_List_fromArray(
								[
									$author$project$Main$dateView(model.f),
									$author$project$Main$newsView(model)
								])),
							$author$project$Main$crayfishCount(model.f)
						])),
					$author$project$Main$toolbar(model),
					$author$project$Main$menuView(model),
					$author$project$Main$planView(model),
					$author$project$Main$dialogView(model)
				]));
	}
};
var $author$project$Main$main = $elm$browser$Browser$element(
	{hC: $author$project$Main$init, il: $author$project$Main$subscriptions, ix: $author$project$Main$update, iB: $author$project$Main$view});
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
														{eb: calm, ap: height, dO: pixelRatio, gx: seed, d3: webgl, a0: width});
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