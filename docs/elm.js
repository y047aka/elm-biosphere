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
	if (region.t.aZ === region.n.aZ)
	{
		return 'on line ' + region.t.aZ;
	}
	return 'on lines ' + region.t.aZ + ' through ' + region.n.aZ;
}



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
		impl.cN,
		impl.c9,
		impl.c4,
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
		ad: func(record.ad),
		bO: record.bO,
		bK: record.bK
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
		var message = !tag ? value : tag < 3 ? value.a : value.ad;
		var stopPropagation = tag == 1 ? value.b : tag == 3 && value.bO;
		var currentEventNode = (
			stopPropagation && event.stopPropagation(),
			(tag == 2 ? value.b : tag == 3 && value.bK) && event.preventDefault(),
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
		impl.cN,
		impl.c9,
		impl.c4,
		function(sendToApp, initialModel) {
			var view = impl.da;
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
		impl.cN,
		impl.c9,
		impl.c4,
		function(sendToApp, initialModel) {
			var divertHrefToApp = impl.bM && impl.bM(sendToApp)
			var view = impl.da;
			var title = _VirtualDom_doc.title;
			var bodyNode = _VirtualDom_doc.body;
			var currNode = _VirtualDom_virtualize(bodyNode);
			return _Browser_makeAnimator(initialModel, function(model)
			{
				_VirtualDom_divertHrefToApp = divertHrefToApp;
				var doc = view(model);
				var nextNode = _VirtualDom_node('body')(_List_Nil)(doc.cC);
				var patches = _VirtualDom_diff(currNode, nextNode);
				bodyNode = _VirtualDom_applyPatches(bodyNode, currNode, patches, sendToApp);
				currNode = nextNode;
				_VirtualDom_divertHrefToApp = 0;
				(title !== doc.c5) && (_VirtualDom_doc.title = title = doc.c5);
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
	var onUrlChange = impl.c0;
	var onUrlRequest = impl.c1;
	var key = function() { key.a(onUrlChange(_Browser_getUrl())); };

	return _Browser_document({
		bM: function(sendToApp)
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
							&& curr.ck === next.ck
							&& curr.b7 === next.b7
							&& curr.ch.a === next.ch.a
						)
							? $elm$browser$Browser$Internal(next)
							: $elm$browser$Browser$External(href)
					));
				}
			});
		},
		cN: function(flags)
		{
			return A3(impl.cN, flags, _Browser_getUrl(), key);
		},
		da: impl.da,
		c9: impl.c9,
		c4: impl.c4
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
		? { cK: 'hidden', cF: 'visibilitychange' }
		:
	(typeof _VirtualDom_doc.mozHidden !== 'undefined')
		? { cK: 'mozHidden', cF: 'mozvisibilitychange' }
		:
	(typeof _VirtualDom_doc.msHidden !== 'undefined')
		? { cK: 'msHidden', cF: 'msvisibilitychange' }
		:
	(typeof _VirtualDom_doc.webkitHidden !== 'undefined')
		? { cK: 'webkitHidden', cF: 'webkitvisibilitychange' }
		: { cK: 'hidden', cF: 'visibilitychange' };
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
		cp: _Browser_getScene(),
		cv: {
			aM: _Browser_window.pageXOffset,
			aN: _Browser_window.pageYOffset,
			cy: _Browser_doc.documentElement.clientWidth,
			b6: _Browser_doc.documentElement.clientHeight
		}
	};
}

function _Browser_getScene()
{
	var body = _Browser_doc.body;
	var elem = _Browser_doc.documentElement;
	return {
		cy: Math.max(body.scrollWidth, body.offsetWidth, elem.scrollWidth, elem.offsetWidth, elem.clientWidth),
		b6: Math.max(body.scrollHeight, body.offsetHeight, elem.scrollHeight, elem.offsetHeight, elem.clientHeight)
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
			cp: {
				cy: node.scrollWidth,
				b6: node.scrollHeight
			},
			cv: {
				aM: node.scrollLeft,
				aN: node.scrollTop,
				cy: node.clientWidth,
				b6: node.clientHeight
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
			cp: _Browser_getScene(),
			cv: {
				aM: x,
				aN: y,
				cy: _Browser_doc.documentElement.clientWidth,
				b6: _Browser_doc.documentElement.clientHeight
			},
			bE: {
				aM: x + rect.left,
				aN: y + rect.top,
				cy: rect.width,
				b6: rect.height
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
var $elm$core$Basics$EQ = 1;
var $elm$core$Basics$GT = 2;
var $elm$core$Basics$LT = 0;
var $elm$core$List$cons = _List_cons;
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
		if (!builder.d) {
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.f),
				$elm$core$Array$shiftStep,
				$elm$core$Elm$JsArray$empty,
				builder.f);
		} else {
			var treeLen = builder.d * $elm$core$Array$branchFactor;
			var depth = $elm$core$Basics$floor(
				A2($elm$core$Basics$logBase, $elm$core$Array$branchFactor, treeLen - 1));
			var correctNodeList = reverseNodeList ? $elm$core$List$reverse(builder.i) : builder.i;
			var tree = A2($elm$core$Array$treeFromBuilder, correctNodeList, builder.d);
			return A4(
				$elm$core$Array$Array_elm_builtin,
				$elm$core$Elm$JsArray$length(builder.f) + treeLen,
				A2($elm$core$Basics$max, 5, depth * $elm$core$Array$shiftStep),
				tree,
				builder.f);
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
					{i: nodeList, d: (len / $elm$core$Array$branchFactor) | 0, f: tail});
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
		return {b3: fragment, b7: host, ce: path, ch: port_, ck: protocol, cl: query};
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
var $author$project$Main$Slow = 1;
var $author$project$Main$TitleScreen = 0;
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
						return c.K;
					case 1:
						var _v3 = cl.a;
						return c.F;
					default:
						var _v4 = cl.a;
						return c.C;
				}
			case 1:
				if (!cl.a) {
					if (!cl.b) {
						var _v5 = cl.a;
						var _v6 = cl.b;
						return c.L;
					} else {
						var _v7 = cl.a;
						var _v8 = cl.b;
						return c.M;
					}
				} else {
					if (!cl.b) {
						var _v9 = cl.a;
						var _v10 = cl.b;
						return c.D;
					} else {
						var _v11 = cl.a;
						var _v12 = cl.b;
						return c.E;
					}
				}
			default:
				if (!cl.a) {
					var _v13 = cl.a;
					return c.p;
				} else {
					var _v14 = cl.a;
					return c.s;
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
			c.s,
			A3(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				c.p,
				A3(
					f,
					A2($author$project$Domain$Crayfish$Adult, 1, 0),
					c.D,
					A3(
						f,
						A2($author$project$Domain$Crayfish$Adult, 0, 0),
						c.L,
						A3(
							f,
							A2($author$project$Domain$Crayfish$Adult, 1, 1),
							c.E,
							A3(
								f,
								A2($author$project$Domain$Crayfish$Adult, 0, 1),
								c.M,
								A3(
									f,
									$author$project$Domain$Crayfish$Young(2),
									c.C,
									A3(
										f,
										$author$project$Domain$Crayfish$Young(1),
										c.F,
										A3(
											f,
											$author$project$Domain$Crayfish$Young(0),
											c.K,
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
			p: A3(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				a.p,
				b.p),
			s: A3(
				f,
				$author$project$Domain$Crayfish$Brooding(1),
				a.s,
				b.s),
			C: A3(
				f,
				$author$project$Domain$Crayfish$Young(2),
				a.C,
				b.C),
			D: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 0),
				a.D,
				b.D),
			E: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 1),
				a.E,
				b.E),
			F: A3(
				f,
				$author$project$Domain$Crayfish$Young(1),
				a.F,
				b.F),
			K: A3(
				f,
				$author$project$Domain$Crayfish$Young(0),
				a.K,
				b.K),
			L: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 0),
				a.L,
				b.L),
			M: A3(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 1),
				a.M,
				b.M)
		};
	});
var $author$project$Domain$Crayfish$add = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return a + b;
		}));
var $author$project$Domain$Crayfish$empty = {p: 0, s: 0, C: 0, D: 0, E: 0, F: 0, K: 0, L: 0, M: 0};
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
var $elm$core$Tuple$second = function (_v0) {
	var y = _v0.b;
	return y;
};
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
					{i: nodeList, d: nodeListSize, f: jsArray});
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
var $elm$core$Basics$atan2 = _Basics_atan2;
var $elm$core$Basics$sin = _Basics_sin;
var $elm$core$Basics$sqrt = _Basics_sqrt;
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
				return A2($author$project$Domain$Crayfish$add, p.b, acc);
			}),
		$author$project$Domain$Crayfish$empty,
		w.c);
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
		bW: $author$project$Domain$Crayfish$active(sum),
		cA: $author$project$Domain$Crayfish$adultsTotal(sum),
		cD: $author$project$Domain$Crayfish$burrowed(sum),
		aV: $author$project$Domain$Crayfish$juveniles(sum),
		c6: $author$project$Domain$Crayfish$total(sum)
	};
};
var $author$project$Domain$WaterDict$WaterDict = $elm$core$Basics$identity;
var $elm$core$Dict$RBEmpty_elm_builtin = {$: -2};
var $elm$core$Dict$empty = $elm$core$Dict$RBEmpty_elm_builtin;
var $author$project$Domain$WaterDict$empty = $elm$core$Dict$empty;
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
							{K: v});
					case 1:
						var _v3 = cl.a;
						return _Utils_update(
							c,
							{F: v});
					default:
						var _v4 = cl.a;
						return _Utils_update(
							c,
							{C: v});
				}
			case 1:
				if (!cl.a) {
					if (!cl.b) {
						var _v5 = cl.a;
						var _v6 = cl.b;
						return _Utils_update(
							c,
							{L: v});
					} else {
						var _v7 = cl.a;
						var _v8 = cl.b;
						return _Utils_update(
							c,
							{M: v});
					}
				} else {
					if (!cl.b) {
						var _v9 = cl.a;
						var _v10 = cl.b;
						return _Utils_update(
							c,
							{D: v});
					} else {
						var _v11 = cl.a;
						var _v12 = cl.b;
						return _Utils_update(
							c,
							{E: v});
					}
				}
			default:
				if (!cl.a) {
					var _v13 = cl.a;
					return _Utils_update(
						c,
						{p: v});
				} else {
					var _v14 = cl.a;
					return _Utils_update(
						c,
						{s: v});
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
var $author$project$Domain$Natives$initial = {bj: 0, bk: 80, bm: 70, bq: 40, bs: 60, bw: 150, bz: 6};
var $author$project$Domain$Water$Clarity = $elm$core$Basics$identity;
var $author$project$Domain$Water$initialClarity = {a2: 0, ag: 0.5};
var $author$project$Domain$Management$DerbyDays = 0;
var $author$project$Domain$Management$DigDays = 1;
var $author$project$Domain$Management$chargeSpec = function (charged) {
	if (!charged) {
		return {aD: 1, a1: 21};
	} else {
		return {aD: 3, a1: 2};
	}
};
var $author$project$Domain$Management$full = function (charged) {
	return {
		aF: 0,
		X: $author$project$Domain$Management$chargeSpec(charged).aD
	};
};
var $author$project$Domain$Management$initialCrew = {
	bh: $author$project$Domain$Management$full(0),
	bi: $author$project$Domain$Management$full(1),
	by: 3
};
var $author$project$Domain$Management$Bare = 0;
var $author$project$Domain$Management$initialGatherer = {b5: 0, bG: 1, bN: $elm$core$Maybe$Nothing};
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
var $author$project$Domain$World$noCatch = {ai: 0, aj: 0, al: 0, am: 0, an: 0, bR: 0};
var $author$project$Domain$Management$noGear = {aP: 0, B: 0};
var $author$project$Domain$Management$noTraps = {B: 0, aT: 0};
var $author$project$Domain$Disturbance$Disturbance = $elm$core$Basics$identity;
var $author$project$Domain$Disturbance$none = $author$project$Domain$WaterDict$empty;
var $author$project$Domain$Pond$plantCeiling = function (t) {
	return (t.aQ < 0.6) ? 1.0 : ((t.aQ < 1.1) ? 0.6 : 0.15);
};
var $author$project$Domain$Calendar$daysElapsed = function (_v0) {
	var d = _v0;
	return d;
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
			return $.bJ;
		},
		w.c) / $author$project$Domain$Pond$waterTileCount;
};
var $elm$core$Basics$pow = _Basics_pow;
var $author$project$Domain$Water$transparency = function (_v0) {
	var c = _v0;
	return 15 + (135 * A2($elm$core$Basics$pow, 1 - c.ag, 1.5));
};
var $author$project$Domain$World$transparency = function (w) {
	return $author$project$Domain$Water$transparency(w.R);
};
var $author$project$Domain$World$recordSnapshot = function (w) {
	var census = $author$project$Domain$World$crayfishCensus(w);
	return _Utils_update(
		w,
		{
			bn: A2(
				$elm$core$List$cons,
				{
					bB: w.bB,
					av: w.av,
					b: census,
					b0: $author$project$Domain$Calendar$daysElapsed(w.j),
					cT: w.cT,
					cg: $author$project$Domain$World$plantCover(w),
					c7: $author$project$Domain$World$transparency(w)
				},
				w.bn)
		});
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
var $author$project$Domain$Pond$Submerged = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Pond$footing = F2(
	function (drawdown, t) {
		var d = t.aQ - drawdown;
		return (d <= 0.03) ? $author$project$Domain$Pond$Exposed : $author$project$Domain$Pond$Submerged(d);
	});
var $elm$core$Basics$neq = _Utils_notEqual;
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
var $elm$core$Maybe$withDefault = F2(
	function (_default, maybe) {
		if (!maybe.$) {
			var value = maybe.a;
			return value;
		} else {
			return _default;
		}
	});
var $author$project$Domain$Pond$cellOf = function (_v0) {
	var k = _v0;
	return A2(
		$elm$core$Maybe$withDefault,
		0,
		A2($elm$core$Array$get, k, $author$project$Domain$Pond$waterGrid));
};
var $elm$core$Basics$composeR = F3(
	function (f, g, x) {
		return g(
			f(x));
	});
var $author$project$Domain$Pond$DamShore = 0;
var $author$project$Domain$Pond$NaturalShore = 1;
var $elm$core$Maybe$andThen = F2(
	function (callback, maybeValue) {
		if (!maybeValue.$) {
			var value = maybeValue.a;
			return callback(value);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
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
var $elm$core$Basics$min = F2(
	function (x, y) {
		return (_Utils_cmp(x, y) < 0) ? x : y;
	});
var $author$project$Domain$Pond$depthAt = F2(
	function (x, y) {
		var towardDam = 0.5 + (0.5 * (y / 13));
		var r = A2(
			$elm$core$Basics$min,
			1,
			A2($author$project$Domain$Pond$normalizedRadius, x, y));
		return 0.1 + ((1.45 * (1 - r)) * towardDam);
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
var $elm$core$Basics$negate = function (n) {
	return -n;
};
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
			aQ: (terrain === 2) ? A2($author$project$Domain$Pond$depthAt, x, y) : 0,
			b_: i,
			cq: i,
			bv: shore,
			bQ: terrain,
			bU: A2(
				$elm$core$Maybe$map,
				$elm$core$Basics$identity,
				A2(
					$elm$core$Maybe$andThen,
					$elm$core$Basics$identity,
					A2($elm$core$Array$get, i, $author$project$Domain$Pond$ordinalOfGrid))),
			aM: x,
			aN: y
		};
	});
var $author$project$Domain$Pond$terrains = A2($elm$core$Array$initialize, $author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows, $author$project$Domain$Pond$terrainAt);
var $author$project$Domain$Pond$tiles = A2(
	$elm$core$Array$initialize,
	$author$project$Domain$Pond$cols * $author$project$Domain$Pond$rows,
	$author$project$Domain$Pond$makeTile($author$project$Domain$Pond$terrains));
var $author$project$Domain$Pond$tileAt = function (_v0) {
	var i = _v0;
	return A2(
		$elm$core$Maybe$withDefault,
		A2($author$project$Domain$Pond$makeTile, $author$project$Domain$Pond$terrains, 0),
		A2($elm$core$Array$get, i, $author$project$Domain$Pond$tiles));
};
var $author$project$Domain$Pond$waterTile = A2($elm$core$Basics$composeR, $author$project$Domain$Pond$cellOf, $author$project$Domain$Pond$tileAt);
var $author$project$Domain$World$activeTrapCount = F2(
	function (dd, traps) {
		return A3(
			$author$project$Domain$WaterDict$foldl,
			F3(
				function (c, _v0, n) {
					return (!_Utils_eq(
						A2(
							$author$project$Domain$Pond$footing,
							dd,
							$author$project$Domain$Pond$waterTile(c)),
						$author$project$Domain$Pond$Exposed)) ? (n + 1) : n;
				}),
			0,
			traps);
	});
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
var $author$project$Domain$Crayfish$broodDegreeDays = {p: 480, s: 742};
var $elm$core$Basics$clamp = F3(
	function (low, high, number) {
		return (_Utils_cmp(number, low) < 0) ? low : ((_Utils_cmp(number, high) > 0) ? high : number);
	});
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
		{ay: 205, cr: 1, aJ: 300}
	]);
var $elm$core$List$sum = function (numbers) {
	return A3($elm$core$List$foldl, $elm$core$Basics$add, 0, numbers);
};
var $author$project$Domain$Crayfish$spawnRate = function (doy) {
	return $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (w) {
				return w.cr / ((w.aJ - w.ay) + 1);
			},
			A2(
				$elm$core$List$filter,
				function (w) {
					return (_Utils_cmp(doy, w.ay) > -1) && (_Utils_cmp(doy, w.aJ) < 1);
				},
				$author$project$Domain$Crayfish$spawnWindows)));
};
var $author$project$Domain$Crayfish$brood = F3(
	function (h, _v0, c) {
		var mated = _v0.cR;
		var gathering = _v0.cJ;
		var released = A2(
			$author$project$Domain$Crayfish$get,
			$author$project$Domain$Crayfish$Brooding(1),
			c) * A2($author$project$Domain$Crayfish$development, $author$project$Domain$Crayfish$broodDegreeDays.s, h.as);
		var free = $author$project$Domain$Crayfish$active(c) + $author$project$Domain$Crayfish$burrowed(c);
		var smallShare = (free > 0) ? (A2($author$project$Domain$Crayfish$adultsOf, 0, c) / free) : 0.5;
		var spawning = function () {
			var _v1 = _Utils_Tuple2(h.ax, h.bv);
			_v1$2:
			while (true) {
				if (!_v1.a.$) {
					switch (_v1.b) {
						case 0:
							var _v2 = _v1.b;
							return A2(
								$elm$core$Basics$min,
								0.5 * free,
								((free * mated) * gathering) * $author$project$Domain$Crayfish$spawnRate(h.bC));
						case 1:
							var _v3 = _v1.b;
							return A2(
								$elm$core$Basics$min,
								0.5 * free,
								((free * mated) * gathering) * $author$project$Domain$Crayfish$spawnRate(h.bC));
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
		var eggsOut = eggs * A2($author$project$Domain$Crayfish$development, $author$project$Domain$Crayfish$broodDegreeDays.p, h.as);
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
var $author$project$Domain$Crayfish$burrow = F2(
	function (h, c) {
		var rateOut = function () {
			var _v1 = h.ax;
			if (_v1.$ === 1) {
				return 0;
			} else {
				return ((h.as >= 13) && (!h.bD)) ? (0.08 * h.bA) : 0;
			}
		}();
		var nearBank = h.bv !== 2;
		var drying = function () {
			var _v0 = h.ax;
			if (_v0.$ === 1) {
				return nearBank ? 0.35 : 0.15;
			} else {
				var depth = _v0.a;
				return (h.bD && (depth < 0.3)) ? 0.08 : 0;
			}
		}();
		var coldness = (h.as < 10) ? 0.06 : ((h.as < 13) ? 0.02 : 0);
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
var $author$project$Domain$Water$consolidate = function (_v0) {
	var c = _v0;
	return _Utils_update(
		c,
		{a2: 1});
};
var $author$project$Domain$World$crayfishDensity = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return (t.bW + (0.3 * t.aV)) / $author$project$Domain$Pond$waterTileCount;
};
var $author$project$Domain$Calendar$startOffset = 120;
var $author$project$Domain$Calendar$dayOfYear = function (_v0) {
	var d = _v0;
	return A2($elm$core$Basics$modBy, 365, d + $author$project$Domain$Calendar$startOffset);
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
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (h.as - 15) / 10);
		var upsizing = (A2(
			$author$project$Domain$Crayfish$get,
			A2($author$project$Domain$Crayfish$Adult, 0, 0),
			c) * warmth) / $author$project$Domain$Crayfish$adultGrowthDays;
		var submerged = function () {
			var _v2 = h.ax;
			if (_v2.$ === 1) {
				return false;
			} else {
				return true;
			}
		}();
		var refuge = 1 + (4 * h.bJ);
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
			var _v0 = h.ax;
			if (_v0.$ === 1) {
				return (h.bv === 2) ? 0.012 : 0.002;
			} else {
				return 0;
			}
		}();
		var adultsHere = $author$project$Domain$Crayfish$adultsTotal(c);
		var act = h.bA;
		var broodingMortality = burrowMortality + ((0.0004 * act) * adultsHere);
		var foodShortage = (0.0012 * act) / ((1 + (3 * h.bJ)) + ((0.15 * youngHere) / (adultsHere + 1)));
		var adultMortality = (((0.0011 + ((0.0004 * act) * adultsHere)) + foodShortage) + ((0.0004 * act) * h.bB)) + (submerged ? 0 : 0.06);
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
			return ((((0.003 + (0.008 * act)) + ((((0.006 * act) * adultsHere) / refuge) * $author$project$Domain$Crayfish$preyFactor(size))) + (((0.0006 * act) * youngHere) / refuge)) + (((0.004 * act) * h.bB) * $author$project$Domain$Crayfish$preyFactor(size))) + (submerged ? 0 : 0.25);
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
var $author$project$Domain$Water$light = F2(
	function (_v0, foot) {
		var c = _v0;
		if (!foot.$) {
			var d = foot.a;
			return A3($elm$core$Basics$clamp, 0.05, 1, 1 - (c.ag * (0.4 + (0.9 * d))));
		} else {
			return 1;
		}
	});
var $author$project$Domain$World$growPlant = F7(
	function (temperature, act, carp, clarity, t, foot, p) {
		var warmth = A3($elm$core$Basics$clamp, 0, 1, (temperature - 12) / 10);
		var v = p.bJ;
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		var carpDamage = ((0.0012 * carp) * act) * v;
		var c = p.b;
		var grazing = (((0.006 * act) * ($author$project$Domain$Crayfish$active(c) + (0.25 * $author$project$Domain$Crayfish$juveniles(c)))) * v) / (v + 0.05);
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
			i: _List_Nil,
			d: 0,
			f: A3(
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
					var offset = builder.d * $elm$core$Array$branchFactor;
					var mappedLeaf = $elm$core$Array$Leaf(
						A3($elm$core$Elm$JsArray$indexedMap, func, offset, leaf));
					return {
						i: A2($elm$core$List$cons, mappedLeaf, builder.i),
						d: builder.d + 1,
						f: builder.f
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
var $author$project$Domain$Natives$DivingBeetle = 3;
var $author$project$Domain$Natives$Dragonfly = 5;
var $author$project$Domain$Natives$Funa = 1;
var $author$project$Domain$Natives$Loach = 2;
var $author$project$Domain$Natives$Medaka = 0;
var $author$project$Domain$Natives$Snail = 6;
var $author$project$Domain$Natives$WaterScorpion = 4;
var $author$project$Domain$Natives$all = _List_fromArray(
	[0, 1, 2, 3, 4, 5, 6]);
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
var $author$project$Domain$Crayfish$smallAdultBaited = 0.05;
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
				return eff.cP * A2($author$project$Domain$Crayfish$sizeFactor, bias, size);
			case 1:
				if (!cl.b) {
					var st = cl.a;
					var _v1 = cl.b;
					return eff.bY * A2($author$project$Domain$Crayfish$statureFactor, bias, st);
				} else {
					var _v2 = cl.b;
					return 0;
				}
			default:
				var clutch = cl.a;
				return eff.bY * $author$project$Domain$Crayfish$broodingCatch(clutch);
		}
	});
var $author$project$Domain$Natives$get = F2(
	function (n, ns) {
		switch (n) {
			case 0:
				return ns.bs;
			case 1:
				return ns.bm;
			case 2:
				return ns.bq;
			case 3:
				return ns.bj;
			case 4:
				return ns.bz;
			case 5:
				return ns.bk;
			default:
				return ns.bw;
		}
	});
var $author$project$Domain$Management$SetTrap = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Trap$Trap = $elm$core$Basics$identity;
var $author$project$Domain$Trap$set = F2(
	function (gear, k) {
		return {az: gear, T: $author$project$Domain$Crayfish$empty, ac: k, ar: 0};
	});
var $author$project$Domain$Trap$haul = function (_v0) {
	var t = _v0;
	return _Utils_Tuple2(
		t.T,
		A2($author$project$Domain$Trap$set, t.az, t.ac));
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
var $elm$core$Basics$compare = _Utils_compare;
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
var $author$project$Domain$Pond$ordinal = function (_v0) {
	var k = _v0;
	return k;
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
var $author$project$Domain$Trap$kind = function (_v0) {
	var t = _v0;
	return t.ac;
};
var $author$project$Domain$World$tally = F3(
	function (method, n, c) {
		switch (method.$) {
			case 0:
				switch (method.a) {
					case 0:
						var _v1 = method.a;
						return _Utils_update(
							c,
							{al: c.al + n});
					case 1:
						var _v2 = method.a;
						return _Utils_update(
							c,
							{an: c.an + n});
					default:
						var _v3 = method.a;
						return _Utils_update(
							c,
							{ai: c.ai + n});
				}
			case 2:
				return _Utils_update(
					c,
					{aj: c.aj + n});
			case 1:
				return _Utils_update(
					c,
					{bR: c.bR + n});
			default:
				return _Utils_update(
					c,
					{am: c.am + n});
		}
	});
var $author$project$Domain$World$haulAt = F3(
	function (wc, trap, w) {
		var _v0 = $author$project$Domain$Trap$haul(trap);
		var got = _v0.a;
		var fresh = _v0.b;
		return _Utils_update(
			w,
			{
				bc: A3(
					$author$project$Domain$World$tally,
					$author$project$Domain$Management$SetTrap(
						$author$project$Domain$Trap$kind(trap)),
					$author$project$Domain$Crayfish$total(got),
					w.bc),
				bR: A3($author$project$Domain$WaterDict$insert, wc, fresh, w.bR)
			});
	});
var $author$project$Domain$Crayfish$map = F2(
	function (f, _v0) {
		var c = _v0;
		return {
			p: A2(
				f,
				$author$project$Domain$Crayfish$Brooding(0),
				c.p),
			s: A2(
				f,
				$author$project$Domain$Crayfish$Brooding(1),
				c.s),
			C: A2(
				f,
				$author$project$Domain$Crayfish$Young(2),
				c.C),
			D: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 0),
				c.D),
			E: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 1, 1),
				c.E),
			F: A2(
				f,
				$author$project$Domain$Crayfish$Young(1),
				c.F),
			K: A2(
				f,
				$author$project$Domain$Crayfish$Young(0),
				c.K),
			L: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 0),
				c.L),
			M: A2(
				f,
				A2($author$project$Domain$Crayfish$Adult, 0, 1),
				c.M)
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
var $elm$core$Basics$round = _Basics_round;
var $author$project$Domain$Natives$set = F3(
	function (n, v, ns) {
		switch (n) {
			case 0:
				return _Utils_update(
					ns,
					{bs: v});
			case 1:
				return _Utils_update(
					ns,
					{bm: v});
			case 2:
				return _Utils_update(
					ns,
					{bq: v});
			case 3:
				return _Utils_update(
					ns,
					{bj: v});
			case 4:
				return _Utils_update(
					ns,
					{bz: v});
			case 5:
				return _Utils_update(
					ns,
					{bk: v});
			default:
				return _Utils_update(
					ns,
					{bw: v});
		}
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
var $author$project$Domain$Crayfish$sub = $author$project$Domain$Crayfish$map2(
	F3(
		function (_v0, a, b) {
			return A2($elm$core$Basics$max, 0, a - b);
		}));
var $author$project$Domain$World$totalCaught = function (w) {
	var c = w.bc;
	return ((((c.al + c.an) + c.aj) + c.bR) + c.am) + c.ai;
};
var $author$project$Domain$World$kaiboriHarvest = function (w) {
	var withTrapsCleared = A3($author$project$Domain$WaterDict$foldl, $author$project$Domain$World$haulAt, w, w.bR);
	var trapHaul = $author$project$Domain$World$totalCaught(withTrapsCleared) - $author$project$Domain$World$totalCaught(w);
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
		w.cT,
		$author$project$Domain$Natives$all);
	var dd = $author$project$Domain$Water$drawdown(w.bU);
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
				var c = p.b;
				var caughtHere = A2(
					$author$project$Domain$Crayfish$map,
					F2(
						function (cl, v) {
							return v * A3(
								$author$project$Domain$Crayfish$catchRate,
								0,
								{bY: eff, cP: eff},
								cl);
						}),
					c);
				return _Utils_Tuple2(
					_Utils_update(
						p,
						{
							b: A2($author$project$Domain$Crayfish$sub, c, caughtHere)
						}),
					$author$project$Domain$Crayfish$total(caughtHere));
			}),
		w.c);
	var _v0 = results;
	var patches = _v0.a;
	var harvested = _v0.b;
	var w_ = _Utils_update(
		withTrapsCleared,
		{
			bB: 0,
			bc: A3($author$project$Domain$World$tally, $author$project$Domain$Management$Kaibori, harvested, withTrapsCleared.bc),
			cT: natives,
			c: patches,
			bR: $author$project$Domain$WaterDict$empty
		});
	var hidden = $author$project$Domain$World$crayfishTotals(w_).c6;
	return _Utils_Tuple2(
		w_,
		_List_fromArray(
			[
				$author$project$Domain$Story$KaiboriHarvest(
				{
					bB: w.bB,
					bc: $elm$core$Basics$round(harvested),
					cK: $elm$core$Basics$round(hidden),
					cs: $elm$core$Basics$round(w.aB),
					c8: $elm$core$Basics$round(trapHaul),
					bR: $author$project$Domain$WaterDict$size(w.bR)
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
var $author$project$Domain$Trap$ByHand = {$: 0};
var $author$project$Domain$Trap$NoEffect = 1;
var $author$project$Domain$Trap$SlowRelease = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Trap$SmallOnesAvoid = 0;
var $author$project$Domain$Trap$spec = function (k) {
	if (!k) {
		return {a8: 20, a9: 0.6, Q: 30, bf: 0, bl: $author$project$Domain$Trap$ByHand, bo: 10, bp: 0.04, bt: 2.5, bu: 0};
	} else {
		return {
			a8: 60,
			a9: 0.5,
			Q: 200,
			bf: 1,
			bl: $author$project$Domain$Trap$SlowRelease(7),
			bo: 40,
			bp: 0.01,
			bt: 8,
			bu: 1
		};
	}
};
var $author$project$Domain$Trap$bait = function (_v0) {
	var t = _v0;
	var keep = 0.7 + (0.05 * t.az.aP);
	var _v1 = $author$project$Domain$Trap$spec(t.ac).bl;
	if (!_v1.$) {
		return A2($elm$core$Basics$pow, keep, t.ar);
	} else {
		var days = _v1.a;
		return A2(
			$elm$core$Basics$pow,
			keep,
			A2($elm$core$Basics$max, 0, (t.ar - (days + (2 * t.az.aP))) + 1));
	}
};
var $author$project$Domain$Trap$siting = function (_v0) {
	var shore = _v0.bv;
	var depth = _v0.b1;
	if (shore === 2) {
		return (depth < 0.5) ? 0.5 : ((depth < 1.0) ? 0.3 : 0.15);
	} else {
		return 1;
	}
};
var $author$project$Domain$Trap$attraction = F3(
	function (act, place, trap) {
		var t = trap;
		return 1 + ((($author$project$Domain$Trap$spec(t.ac).bt * act) * $author$project$Domain$Trap$bait(trap)) * $author$project$Domain$Trap$siting(place));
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
	return $author$project$Domain$Pond$tileAt(cell).bU;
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
var $author$project$Domain$World$move = F4(
	function (act, dd, traps, patches) {
		var weightsFor = function (lured) {
			return A2(
				$author$project$Domain$WaterMap$indexedMap,
				F2(
					function (c, p) {
						var t = $author$project$Domain$Pond$waterTile(c);
						var _v9 = A2($author$project$Domain$Pond$footing, dd, t);
						if (_v9.$ === 1) {
							return 0;
						} else {
							var depth = _v9.a;
							return (($author$project$Domain$World$zonePreference(depth) * (1 + (1.5 * p.bJ))) * $author$project$Domain$World$shoreBonus(t.bv)) * function () {
								var _v10 = _Utils_Tuple2(
									lured,
									A2($author$project$Domain$WaterDict$get, c, traps));
								if (_v10.a && (!_v10.b.$)) {
									var trap = _v10.b.a;
									return A3(
										$author$project$Domain$Trap$attraction,
										act,
										{b1: depth, bv: t.bv},
										trap);
								} else {
									return 1;
								}
							}();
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
				cc: $author$project$Domain$WaterMap$initialize(
					function (c) {
						return $elm$core$List$sum(
							A2(
								$elm$core$List$map,
								weightOf,
								$author$project$Domain$Pond$neighbors(c)));
					}),
				bV: weightOf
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
			return !luredField.bV(c);
		};
		var fraction = F2(
			function (base, c) {
				return exposedAt(c) ? 0.9 : (base * act);
			});
		var diffuse = F3(
			function (_v1, base, field_) {
				var weightOf = _v1.bV;
				var neighborWeight = _v1.cc;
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
											return $.b;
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
							b: A3(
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
								p.b,
								moving)
						});
				}),
			patches);
	});
var $author$project$Domain$Water$stepClarity = F2(
	function (d, _v0) {
		var c = _v0;
		var target = function () {
			var _v1 = d.cm;
			switch (_v1.$) {
				case 1:
					return 0.9;
				case 2:
					return c.ag;
				case 3:
					return 0.7;
				default:
					return A3($elm$core$Basics$clamp, 0.05, 1, (((0.35 * (1 - (0.6 * c.a2))) + (((0.6 * d.bA) * d.be) / (d.be + 4))) + ((0.35 * d.bB) / (d.bB + 3))) - (0.55 * d.cg));
			}
		}();
		return {
			a2: A2($elm$core$Basics$max, 0, c.a2 - (1 / (3 * 365))),
			ag: c.ag + (0.04 * (target - c.ag))
		};
	});
var $author$project$Domain$World$murkiness = F2(
	function (act, w) {
		return _Utils_update(
			w,
			{
				R: A2(
					$author$project$Domain$Water$stepClarity,
					{
						bA: act,
						bB: w.bB,
						be: $author$project$Domain$World$crayfishDensity(w),
						cg: $author$project$Domain$World$plantCover(w),
						cm: w.bU
					},
					w.R)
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
var $author$project$Domain$Crayfish$broodSize = {cL: 400, cQ: 200};
var $elm$random$Random$constant = function (value) {
	return function (seed) {
		return _Utils_Tuple2(value, seed);
	};
};
var $elm$core$Basics$abs = function (n) {
	return (n < 0) ? (-n) : n;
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
						A2($elm$random$Random$float, $author$project$Domain$Crayfish$broodSize.cQ, $author$project$Domain$Crayfish$broodSize.cL)));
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
								b: A3(
									$author$project$Domain$Crayfish$update,
									$author$project$Domain$Crayfish$Young(0),
									$elm$core$Basics$add(n),
									p.b)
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
	var r = $author$project$Domain$Trap$spec(k).bu;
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
var $author$project$Domain$Trap$sizeFactor = function (_v0) {
	var t = _v0;
	return 1 + (t.az.B / 3);
};
var $author$project$Domain$Trap$room = function (trap) {
	var t = trap;
	return A3(
		$elm$core$Basics$clamp,
		0,
		1,
		1 - (($author$project$Domain$Crayfish$adultsTotal(t.T) + (0.3 * $author$project$Domain$Crayfish$juveniles(t.T))) / ($author$project$Domain$Trap$spec(t.ac).Q * $author$project$Domain$Trap$sizeFactor(trap))));
};
var $author$project$Domain$Trap$readiness = F2(
	function (act, trap) {
		return (act * $author$project$Domain$Trap$bait(trap)) * $author$project$Domain$Trap$room(trap);
	});
var $author$project$Domain$Trap$fish = F4(
	function (activity, place, here, trap) {
		var t = trap;
		var share = F2(
			function (part, whole) {
				return (whole > 0) ? (part / whole) : 0;
			});
		var s = $author$project$Domain$Trap$spec(t.ac);
		var k = A2($author$project$Domain$Trap$readiness, activity, trap) * $author$project$Domain$Trap$siting(place);
		var willing = A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return v * (1 - A2(
						$elm$core$Basics$pow,
						$elm$core$Basics$e,
						(-A3(
							$author$project$Domain$Crayfish$catchRate,
							2,
							{bY: s.a9, cP: s.bp},
							cl)) * k));
				}),
			here);
		var willingAdults = $author$project$Domain$Crayfish$adultsTotal(willing);
		var ca = A2(
			$elm$core$Basics$min,
			(s.a8 * $author$project$Domain$Trap$sizeFactor(trap)) * $author$project$Domain$Trap$room(trap),
			willingAdults);
		var deterrence = function () {
			var _v0 = s.bf;
			if (!_v0) {
				return A2(
					$elm$core$Basics$pow,
					$elm$core$Basics$e,
					(-(ca + $author$project$Domain$Crayfish$adultsTotal(t.T))) / 3);
			} else {
				return 1;
			}
		}();
		var willingYoung = $author$project$Domain$Crayfish$juveniles(willing) * deterrence;
		var cj = A2(
			$elm$core$Basics$min,
			(s.bo * $author$project$Domain$Trap$sizeFactor(trap)) * $author$project$Domain$Trap$room(trap),
			willingYoung);
		var entered = A2(
			$author$project$Domain$Crayfish$map,
			F2(
				function (cl, v) {
					return $author$project$Domain$Crayfish$isAdult(cl) ? (v * A2(share, ca, willingAdults)) : ((v * deterrence) * A2(share, cj, willingYoung));
				}),
			willing);
		return _Utils_Tuple2(
			entered,
			_Utils_update(
				t,
				{
					T: A2($author$project$Domain$Crayfish$add, t.T, entered)
				}));
	});
var $author$project$Domain$Trap$soak = function (_v0) {
	var t = _v0;
	return _Utils_update(
		t,
		{ar: t.ar + 1});
};
var $author$project$Domain$World$runTraps = F4(
	function (act, dd, traps, patches) {
		return A3(
			$author$project$Domain$WaterDict$foldl,
			F3(
				function (wc, trap, _v0) {
					var ps = _v0.a;
					var ts = _v0.b;
					var total = _v0.c;
					var t = $author$project$Domain$Pond$waterTile(wc);
					if (_Utils_eq(
						A2($author$project$Domain$Pond$footing, dd, t),
						$author$project$Domain$Pond$Exposed)) {
						return _Utils_Tuple3(
							ps,
							A3(
								$author$project$Domain$WaterDict$insert,
								wc,
								$author$project$Domain$Trap$soak(trap),
								ts),
							total);
					} else {
						var depth = function () {
							var _v4 = A2($author$project$Domain$Pond$footing, dd, t);
							if (!_v4.$) {
								var d = _v4.a;
								return d;
							} else {
								return 0;
							}
						}();
						var place = {b1: depth, bv: t.bv};
						var fishAt = F2(
							function (cell, _v3) {
								var ps1 = _v3.a;
								var trap1 = _v3.b;
								var got = _v3.c;
								if (_Utils_eq(
									A2(
										$author$project$Domain$Pond$footing,
										dd,
										$author$project$Domain$Pond$waterTile(cell)),
									$author$project$Domain$Pond$Exposed)) {
									return _Utils_Tuple3(ps1, trap1, got);
								} else {
									var p = A2($author$project$Domain$WaterMap$get, cell, ps1);
									var c = p.b;
									var _v2 = A4($author$project$Domain$Trap$fish, act, place, c, trap1);
									var entered = _v2.a;
									var trap2 = _v2.b;
									return _Utils_Tuple3(
										A3(
											$author$project$Domain$WaterMap$set,
											cell,
											_Utils_update(
												p,
												{
													b: A2($author$project$Domain$Crayfish$sub, c, entered)
												}),
											ps1),
										trap2,
										got + $author$project$Domain$Crayfish$total(entered));
								}
							});
						var _v1 = A3(
							$elm$core$List$foldl,
							fishAt,
							_Utils_Tuple3(ps, trap, 0),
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
						var ps_ = _v1.a;
						var trap_ = _v1.b;
						var gotHere = _v1.c;
						return _Utils_Tuple3(
							ps_,
							A3(
								$author$project$Domain$WaterDict$insert,
								wc,
								$author$project$Domain$Trap$soak(trap_),
								ts),
							total + gotHere);
					}
				}),
			_Utils_Tuple3(patches, traps, 0),
			traps);
	});
var $author$project$Domain$World$sprout = F2(
	function (t, p) {
		var ceiling = $author$project$Domain$Pond$plantCeiling(t);
		return (ceiling >= 0.6) ? _Utils_update(
			p,
			{
				bJ: A2($elm$core$Basics$min, ceiling, p.bJ + (0.12 * ceiling))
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
				N: _Utils_Tuple2(120, 250),
				O: 0.002,
				P: $author$project$Domain$Natives$Eaten(0.004),
				Q: 1500,
				S: 0.035,
				y: 0,
				I: 0.9,
				V: 12
			};
		case 1:
			return {
				N: _Utils_Tuple2(100, 170),
				O: 0.0005,
				P: $author$project$Domain$Natives$BroodOnly(0.35),
				Q: 300,
				S: 0.05,
				y: 0,
				I: 0.5,
				V: 20
			};
		case 2:
			return {
				N: _Utils_Tuple2(130, 220),
				O: 0.002,
				P: $author$project$Domain$Natives$Eaten(0.0025),
				Q: 600,
				S: 0.02,
				y: 0,
				I: 0.3,
				V: 15
			};
		case 3:
			return {
				N: _Utils_Tuple2(130, 230),
				O: 0.003,
				P: $author$project$Domain$Natives$Eaten(0.006),
				Q: 60,
				S: 0.015,
				y: 0.004,
				I: 0.9,
				V: 3
			};
		case 4:
			return {
				N: _Utils_Tuple2(130, 230),
				O: 0.002,
				P: $author$project$Domain$Natives$Eaten(0.004),
				Q: 150,
				S: 0.02,
				y: 0.006,
				I: 0.95,
				V: 5
			};
		case 5:
			return {
				N: _Utils_Tuple2(120, 270),
				O: 0.003,
				P: $author$project$Domain$Natives$Eaten(0.006),
				Q: 3000,
				S: 0.05,
				y: 1.0,
				I: 0.5,
				V: 40
			};
		default:
			return {
				N: _Utils_Tuple2(140, 240),
				O: 0.006,
				P: $author$project$Domain$Natives$Eaten(0.0035),
				Q: 2000,
				S: 0.02,
				y: 0,
				I: 0.3,
				V: 30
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
		var habitat = (1 - pr.I) + (pr.I * A2($elm$core$Basics$min, 1, p.cg / 0.35));
		var exposure = (count * count) / (count + pr.V);
		var crayfishPressure = p.be * p.bA;
		var capacity = A2($elm$core$Basics$max, 1, pr.Q * habitat);
		var breeding = p.cx && A2($author$project$Domain$Natives$inWindow, pr.N, p.bC);
		var baseline = 0.0007 * count;
		var _v0 = function () {
			if (($author$project$Domain$Natives$mobility(n) === 1) && breeding) {
				if (pr.y >= 1) {
					return _Utils_Tuple3(pr.y * habitat, false, seed);
				} else {
					var welcoming = (habitat > 0.6) && (p.be < 1.5);
					var _v1 = A2(
						$elm$random$Random$step,
						A2($elm$random$Random$float, 0, 1),
						seed);
					var roll = _v1.a;
					var s = _v1.b;
					return (welcoming && ((count < 3) && (_Utils_cmp(roll, pr.y) < 0))) ? _Utils_Tuple3(2, true, s) : _Utils_Tuple3(0, false, s);
				}
			} else {
				return _Utils_Tuple3(0, false, seed);
			}
		}();
		var immigrants = _v0.a;
		var arrived = _v0.b;
		var seed_ = _v0.c;
		var _v2 = function () {
			var _v3 = pr.P;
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
		var predation = (((adultRate * p.be) + (pr.O * p.bB)) * p.bA) * exposure;
		var growth = breeding ? (((pr.S * broodSurvival) * count) * (1 - (count / capacity))) : 0;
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
var $elm$core$Basics$cos = _Basics_cos;
var $elm$core$Basics$pi = _Basics_pi;
var $author$project$Domain$Calendar$waterTemperature = function (date) {
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	return 16 - (11 * $elm$core$Basics$cos(((2 * $elm$core$Basics$pi) * (doy - 25)) / 365));
};
var $author$project$Domain$World$stepEcology = function (world) {
	var pondAdults = $author$project$Domain$World$crayfishTotals(world).cA;
	var freeAdults = function (p) {
		return $author$project$Domain$Crayfish$active(p.b) + $author$project$Domain$Crayfish$burrowed(p.b);
	};
	var date = $author$project$Domain$Calendar$next(world.j);
	var doy = $author$project$Domain$Calendar$dayOfYear(date);
	var mated = _Utils_eq(doy, $author$project$Domain$Crayfish$matingSeasonEnd) ? $author$project$Domain$Crayfish$matedShare(pondAdults) : world.br;
	var temperature = $author$project$Domain$Calendar$waterTemperature(date);
	var act = $author$project$Domain$Crayfish$activity(temperature);
	var _v0 = $author$project$Domain$Water$advance(world.bU);
	var water = _v0.a;
	var waterEvent = _v0.b;
	var dd = $author$project$Domain$Water$drawdown(water);
	var spawnShore = function (t) {
		return (t.bv !== 2) && (!_Utils_eq(
			A2($author$project$Domain$Pond$footing, dd, t),
			$author$project$Domain$Pond$Exposed));
	};
	var draining = $author$project$Domain$Water$isLowered(water);
	var habitatOf = F2(
		function (t, p) {
			return {
				bA: act,
				bB: world.bB / 2,
				bC: doy,
				bD: draining,
				ax: A2($author$project$Domain$Pond$footing, dd, t),
				bJ: p.bJ,
				bv: t.bv,
				as: temperature
			};
		});
	var burrowed = A2(
		$author$project$Domain$World$mapWater,
		F2(
			function (t, p) {
				return _Utils_update(
					p,
					{
						b: A2(
							$author$project$Domain$Crayfish$burrow,
							A2(habitatOf, t, p),
							p.b)
					});
			}),
		world.c);
	var moved = A4($author$project$Domain$World$move, act, dd, world.bR, burrowed);
	var _v1 = A4($author$project$Domain$World$runTraps, act, dd, world.bR, moved);
	var trapped = _v1.a;
	var traps = _v1.b;
	var trapCatch = _v1.c;
	var w0 = _Utils_update(
		world,
		{j: date, c: trapped, bR: traps, bU: water});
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
							R: $author$project$Domain$Water$consolidate(w0.R),
							c: A2($author$project$Domain$World$mapWater, $author$project$Domain$World$sprout, w0.c)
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
		afterEvent.c);
	var shoreFree = _v6.a;
	var pondFree = _v6.b;
	var gathering = (shoreFree > 0) ? (pondFree / shoreFree) : 0;
	var grownAndReleased = A2(
		$author$project$Domain$WaterMap$indexedMap,
		F2(
			function (c, p) {
				var t = $author$project$Domain$Pond$waterTile(c);
				var h = A2(habitatOf, t, p);
				var survived = A2($author$project$Domain$Crayfish$demography, h, p.b);
				var stranded = (draining && _Utils_eq(h.ax, $author$project$Domain$Pond$Exposed)) ? A2(
					$elm$core$Basics$max,
					0,
					$author$project$Domain$Crayfish$total(p.b) - $author$project$Domain$Crayfish$total(survived)) : 0;
				var _v11 = A3(
					$author$project$Domain$Crayfish$brood,
					h,
					{cJ: gathering, cR: mated},
					survived);
				var crayfish = _v11.a;
				var released = _v11.b;
				return _Utils_Tuple2(
					{
						b: crayfish,
						bJ: A7($author$project$Domain$World$growPlant, temperature, act, afterEvent.bB, world.R, t, h.ax, p)
					},
					_Utils_Tuple2(released, stranded));
			}),
		afterEvent.c);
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
		afterEvent.cq);
	var _v9 = _v8.a;
	var spawned = _v9.a;
	var broods = _v9.b;
	var spawnSeed = _v8.b;
	var broodStories = ((pondAdults < 20) && (!$elm$core$List$isEmpty(broods))) ? _List_fromArray(
		[
			$author$project$Domain$Story$BroodReleased(
			{
				aV: $elm$core$Basics$round(
					$elm$core$List$sum(broods)),
				cb: $elm$core$List$length(broods)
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
			{aB: afterEvent.aB + strandedToday, br: mated, c: spawned, cq: spawnSeed, cs: afterEvent.cs + strandedToday}));
	var _v10 = A3(
		$author$project$Domain$Natives$step,
		{
			bA: act,
			bB: w3.bB,
			be: $author$project$Domain$World$crayfishDensity(w3),
			bC: doy,
			cg: $author$project$Domain$World$plantCover(w3),
			cx: !draining
		},
		w3.cT,
		w3.cq);
	var natives = _v10.a;
	var arrived = _v10.b;
	var seed = _v10.c;
	var totals = $author$project$Domain$World$crayfishTotals(w3);
	var patches = (totals.c6 < 0.5) ? A2(
		$author$project$Domain$WaterMap$map,
		function (p) {
			return _Utils_update(
				p,
				{b: $author$project$Domain$Crayfish$empty});
		},
		w3.c) : w3.c;
	return _Utils_Tuple2(
		_Utils_update(
			w3,
			{
				cT: natives,
				c: patches,
				cq: seed,
				Y: {
					aR: w3.Y.aR + trapCatch,
					aK: w3.Y.aK + A2($author$project$Domain$World$activeTrapCount, dd, world.bR)
				}
			}),
		_Utils_ap(
			eventStories,
			_Utils_ap(
				broodStories,
				A2($elm$core$List$map, $author$project$Domain$Story$NativeReturned, arrived))));
};
var $author$project$Domain$World$yearMark = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return {
		cA: $elm$core$Basics$round(t.cA),
		aV: $elm$core$Basics$round(t.aV),
		cg: $elm$core$Basics$round(
			$author$project$Domain$World$plantCover(w) * 100),
		c7: $elm$core$Basics$round(
			$author$project$Domain$World$transparency(w)),
		bR: $author$project$Domain$WaterDict$size(w.bR),
		by: w.m.by
	};
};
var $author$project$Domain$World$init = function (seedValue) {
	var blank = {
		bB: 0,
		bc: $author$project$Domain$World$noCatch,
		aS: 1,
		R: $author$project$Domain$Water$initialClarity,
		av: $elm$core$Maybe$Nothing,
		m: $author$project$Domain$Management$initialCrew,
		j: $author$project$Domain$Calendar$start,
		aU: _List_Nil,
		aa: $author$project$Domain$Disturbance$none,
		x: $author$project$Domain$Management$initialGatherer,
		az: $author$project$Domain$Management$noGear,
		bn: _List_Nil,
		cO: 1,
		aW: _List_Nil,
		aB: 0,
		aX: _List_Nil,
		br: $author$project$Domain$Crayfish$matedShare(1000),
		cT: $author$project$Domain$Natives$initial,
		aE: $elm$core$Maybe$Nothing,
		k: $author$project$Domain$Management$noTraps,
		c: $author$project$Domain$WaterMap$initialize(
			function (c) {
				return {
					b: $author$project$Domain$Crayfish$fromList(
						_List_fromArray(
							[
								_Utils_Tuple2(
								$author$project$Domain$Crayfish$Young(0),
								4),
								_Utils_Tuple2(
								A2($author$project$Domain$Crayfish$Adult, 1, 0),
								6)
							])),
					bJ: 0.05 * $author$project$Domain$Pond$plantCeiling(
						$author$project$Domain$Pond$waterTile(c))
				};
			}),
		ap: $elm$core$Maybe$Nothing,
		W: {ba: 0, bb: 0, ay: $elm$core$Maybe$Nothing, aA: _List_Nil},
		cq: $elm$random$Random$initialSeed(seedValue),
		aH: _List_Nil,
		cs: 0,
		z: _List_Nil,
		Y: {aR: 0, aK: 0},
		bR: $author$project$Domain$WaterDict$empty,
		bU: $author$project$Domain$Water$Full,
		a7: 0,
		au: {
			bc: $author$project$Domain$World$noCatch,
			aY: $elm$core$Maybe$Nothing,
			a_: {cA: 0, aV: 0, cg: 0, c7: 0, bR: 0, by: 0}
		}
	};
	var spunUp = A3(
		$elm$core$List$foldl,
		F2(
			function (_v0, w) {
				return $author$project$Domain$World$stepEcology(w).a;
			}),
		blank,
		A2($elm$core$List$range, 1, 365 * 3));
	var adults = $author$project$Domain$World$crayfishTotals(spunUp).cA;
	return $author$project$Domain$World$recordSnapshot(
		_Utils_update(
			spunUp,
			{
				bB: 0,
				j: $author$project$Domain$Calendar$start,
				cO: adults,
				cT: $author$project$Domain$Natives$initial,
				z: _List_fromArray(
					[$author$project$Domain$Story$Welcome]),
				au: {
					bc: $author$project$Domain$World$noCatch,
					aY: $elm$core$Maybe$Nothing,
					a_: $author$project$Domain$World$yearMark(spunUp)
				}
			}));
};
var $elm$core$Platform$Cmd$batch = _Platform_batch;
var $elm$core$Platform$Cmd$none = $elm$core$Platform$Cmd$batch(_List_Nil);
var $author$project$Main$init = function (seed) {
	return _Utils_Tuple2(
		{
			A: 0,
			w: _List_Nil,
			h: $elm$core$Maybe$Nothing,
			ab: $elm$core$Maybe$Nothing,
			aC: _List_Nil,
			a0: $elm$core$Maybe$Nothing,
			J: _List_Nil,
			aG: 0,
			cq: seed,
			af: 1,
			v: $elm$core$Maybe$Nothing,
			a: $author$project$Domain$World$init(seed)
		},
		$elm$core$Platform$Cmd$none);
};
var $elm$json$Json$Decode$int = _Json_decodeInt;
var $author$project$Main$DropOutside = {$: 7};
var $author$project$Main$Frame = function (a) {
	return {$: 1, a: a};
};
var $elm$core$Platform$Sub$batch = _Platform_batch;
var $elm$core$Platform$Sub$none = $elm$core$Platform$Sub$batch(_List_Nil);
var $elm$browser$Browser$AnimationManager$Delta = function (a) {
	return {$: 1, a: a};
};
var $elm$browser$Browser$AnimationManager$State = F3(
	function (subs, request, oldTime) {
		return {bI: oldTime, co: request, ct: subs};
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
		var request = _v0.co;
		var oldTime = _v0.bI;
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
		var subs = _v0.ct;
		var oldTime = _v0.bI;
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
		return {cf: pids, ct: subs};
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
		return {b2: event, b8: key};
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
			state.cf,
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
		var key = _v0.b8;
		var event = _v0.b2;
		var toMessage = function (_v2) {
			var subKey = _v2.a;
			var _v3 = _v2.b;
			var node = _v3.a;
			var name = _v3.b;
			var decoder = _v3.c;
			return _Utils_eq(subKey, key) ? A2(_Browser_decodeEvent, decoder, event) : $elm$core$Maybe$Nothing;
		};
		var messages = A2($elm$core$List$filterMap, toMessage, state.ct);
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
var $elm$browser$Browser$Events$onMouseUp = A2($elm$browser$Browser$Events$on, 0, 'mouseup');
var $author$project$Main$Paused = 0;
var $author$project$Main$Playing = 1;
var $author$project$Main$running = function (model) {
	return (model.aG === 1) && ($elm$core$List$isEmpty(model.w) && ((!(!model.af)) && (_Utils_eq(model.a.aE, $elm$core$Maybe$Nothing) && _Utils_eq(model.a.ap, $elm$core$Maybe$Nothing))));
};
var $author$project$Main$subscriptions = function (model) {
	return $elm$core$Platform$Sub$batch(
		_List_fromArray(
			[
				($author$project$Main$running(model) || ((!$elm$core$List$isEmpty(model.J)) || (!_Utils_eq(model.v, $elm$core$Maybe$Nothing)))) ? $elm$browser$Browser$Events$onAnimationFrameDelta($author$project$Main$Frame) : $elm$core$Platform$Sub$none,
				(!_Utils_eq(model.h, $elm$core$Maybe$Nothing)) ? $elm$browser$Browser$Events$onMouseUp(
				$elm$json$Json$Decode$succeed($author$project$Main$DropOutside)) : $elm$core$Platform$Sub$none
			]));
};
var $author$project$Domain$Management$ChooseBoon = function (a) {
	return {$: 3, a: a};
};
var $author$project$Main$ClickCell = function (a) {
	return {$: 3, a: a};
};
var $author$project$Main$DropOnCell = function (a) {
	return {$: 6, a: a};
};
var $author$project$Domain$Management$Gather = function (a) {
	return {$: 0, a: a};
};
var $author$project$Main$GotPondRect = function (a) {
	return {$: 10, a: a};
};
var $author$project$Domain$Management$HaulTrap = function (a) {
	return {$: 4, a: a};
};
var $author$project$Domain$Management$MoveTrap = F2(
	function (a, b) {
		return {$: 6, a: a, b: b};
	});
var $author$project$Main$NoOp = {$: 11};
var $author$project$Main$PressCell = function (a) {
	return {$: 5, a: a};
};
var $author$project$Main$daysPerSecond = function (speed) {
	switch (speed) {
		case 0:
			return 0;
		case 1:
			return 1;
		case 2:
			return 3;
		default:
			return 8;
	}
};
var $author$project$Main$LogEntry = F2(
	function (date, story) {
		return {j: date, bP: story};
	});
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
var $author$project$Domain$Calendar$gameYear = function (_v0) {
	var d = _v0;
	return ((d / 365) | 0) + 1;
};
var $author$project$Domain$Calendar$format = function (date) {
	return $elm$core$String$fromInt(
		$author$project$Domain$Calendar$gameYear(date)) + ('年目 ' + ($elm$core$String$fromInt(
		$author$project$Domain$Calendar$month(date)) + ('月' + ($elm$core$String$fromInt(
		$author$project$Domain$Calendar$dayOfMonth(date)) + '日'))));
};
var $author$project$Domain$Story$isImportant = function (story) {
	switch (story.$) {
		case 20:
			return false;
		case 1:
			return false;
		case 18:
			return false;
		default:
			return true;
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
		var date = $author$project$Domain$Calendar$format(model.a.j);
		return _Utils_update(
			model,
			{
				w: _Utils_ap(
					model.w,
					A2($elm$core$List$filter, $author$project$Domain$Story$isImportant, stories)),
				aC: A2(
					$elm$core$List$take,
					40,
					_Utils_ap(
						A2(
							$elm$core$List$map,
							$author$project$Main$LogEntry(date),
							$elm$core$List$reverse(stories)),
						model.aC))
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
					aM: acc.aM + (A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, g) / n),
					aN: acc.aN + (((g / $author$project$Domain$Pond$cols) | 0) / n)
				};
			}),
		{aM: 0, aN: 0},
		$author$project$Domain$Pond$waterGrid);
}();
var $author$project$Domain$Pond$bearing = function (wc) {
	var _v0 = $author$project$Domain$Pond$cellOf(wc);
	var i = _v0;
	var a = A2(
		$elm$core$Basics$atan2,
		((i / $author$project$Domain$Pond$cols) | 0) - $author$project$Domain$Pond$centroid.aN,
		A2($elm$core$Basics$modBy, $author$project$Domain$Pond$cols, i) - $author$project$Domain$Pond$centroid.aM);
	return (a < 0) ? (a + (2 * $elm$core$Basics$pi)) : a;
};
var $author$project$Domain$Trap$count = function (_v0) {
	var t = _v0;
	return $author$project$Domain$Crayfish$total(t.T);
};
var $author$project$Domain$Management$roundsPerDay = function (crew) {
	return 1.2 * crew.by;
};
var $elm$core$List$sortBy = _List_sortBy;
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
var $author$project$Domain$World$crewRounds = function (w) {
	var start = w.W.ba;
	var go = F2(
		function (list, _v0) {
			go:
			while (true) {
				var acc = _v0.a;
				var done = _v0.b;
				var _v1 = _v0.c;
				var budget = _v1.a;
				var last = _v1.b;
				if (list.b) {
					var _v3 = list.a;
					var c = _v3.a;
					var trap = _v3.b;
					var rest = list.b;
					if (budget >= 1) {
						var $temp$list = rest,
							$temp$_v0 = _Utils_Tuple3(
							A3($author$project$Domain$World$haulAt, c, trap, acc),
							A2(
								$elm$core$List$cons,
								_Utils_Tuple2(
									c,
									$author$project$Domain$Trap$count(trap)),
								done),
							_Utils_Tuple2(
								budget - 1,
								$author$project$Domain$Pond$bearing(c)));
						list = $temp$list;
						_v0 = $temp$_v0;
						continue go;
					} else {
						return _Utils_Tuple3(
							acc,
							done,
							_Utils_Tuple2(budget, last));
					}
				} else {
					return _Utils_Tuple3(
						acc,
						done,
						_Utils_Tuple2(budget, last));
				}
			}
		});
	var daily = $author$project$Domain$Management$roundsPerDay(w.m);
	var ahead = function (b) {
		return (_Utils_cmp(b, start) > 0) ? (b - start) : ((b - start) + (2 * $elm$core$Basics$pi));
	};
	var _v4 = A2(
		go,
		A2(
			$elm$core$List$sortBy,
			A2(
				$elm$core$Basics$composeR,
				$elm$core$Tuple$first,
				A2($elm$core$Basics$composeR, $author$project$Domain$Pond$bearing, ahead)),
			$author$project$Domain$WaterDict$toList(w.bR)),
		_Utils_Tuple3(
			w,
			_List_Nil,
			_Utils_Tuple2(
				A2($elm$core$Basics$min, daily, w.W.bb + daily),
				start)));
	var hauledWorld = _v4.a;
	var hauled = _v4.b;
	var _v5 = _v4.c;
	var left = _v5.a;
	var lastBearing = _v5.b;
	return _Utils_update(
		hauledWorld,
		{
			W: {
				ba: lastBearing,
				bb: A2($elm$core$Basics$min, daily, left),
				ay: function () {
					var _v6 = $elm$core$List$reverse(w.W.aA);
					if (_v6.b) {
						var _v7 = _v6.a;
						var c = _v7.a;
						return $elm$core$Maybe$Just(c);
					} else {
						return w.W.ay;
					}
				}(),
				aA: $elm$core$List$reverse(hauled)
			}
		});
};
var $author$project$Domain$Management$xpRate = function (adultRatio) {
	return A3(
		$elm$core$Basics$clamp,
		1,
		10,
		1 / $elm$core$Basics$sqrt(
			A2($elm$core$Basics$max, 0.0001, adultRatio)));
};
var $author$project$Domain$World$xpRate = function (w) {
	return $author$project$Domain$Management$xpRate(
		$author$project$Domain$World$crayfishTotals(w).cA / A2($elm$core$Basics$max, 1, w.cO));
};
var $author$project$Domain$World$gainXp = F2(
	function (before, after) {
		return _Utils_update(
			after,
			{
				a7: after.a7 + ((A2(
					$elm$core$Basics$max,
					0,
					$author$project$Domain$World$totalCaught(after) - $author$project$Domain$World$totalCaught(before)) + A2($elm$core$Basics$max, 0, after.cs - before.cs)) * $author$project$Domain$World$xpRate(before))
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
				var crew = w.m;
				return _Utils_update(
					w,
					{
						m: _Utils_update(
							crew,
							{
								by: A2($elm$core$Basics$min, $author$project$Domain$Management$maxVolunteers, crew.by + n)
							})
					});
			case 23:
				var r = s.a;
				return _Utils_update(
					w,
					{
						au: {
							bc: w.bc,
							aY: $elm$core$Maybe$Just(r.bc),
							a_: r.n
						}
					});
			default:
				return w;
		}
	});
var $author$project$Domain$Crayfish$releaseWindows = _List_fromArray(
	[
		{ay: 260, aJ: 340},
		{ay: 60, aJ: 150}
	]);
var $author$project$Domain$Crayfish$isBreedingRelease = function (doy) {
	return A2(
		$elm$core$List$any,
		function (w) {
			return (_Utils_cmp(doy, w.ay) > -1) && (_Utils_cmp(doy, w.aJ) < 1);
		},
		$author$project$Domain$Crayfish$releaseWindows);
};
var $author$project$Domain$Progress$Declining = 1;
var $author$project$Domain$Progress$HighDensity = 0;
var $author$project$Domain$Progress$phase = function (_v0) {
	var initialAdults = _v0.cO;
	var adults = _v0.cA;
	var total = _v0.c6;
	var ratio = adults / A2($elm$core$Basics$max, 1, initialAdults);
	return (total <= 0) ? 3 : ((ratio < 0.1) ? 2 : ((ratio < 0.5) ? 1 : 0));
};
var $author$project$Domain$World$currentPhase = function (w) {
	var t = $author$project$Domain$World$crayfishTotals(w);
	return $author$project$Domain$Progress$phase(
		{cA: t.cA, cO: w.cO, c6: t.c6});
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
var $author$project$Domain$Progress$recoveryGoals = function (_v0) {
	var plantCover = _v0.cg;
	var natives = _v0.cT;
	var nativeGoal = function (n) {
		return {
			bg: A2($author$project$Domain$Natives$get, n, natives),
			bF: $author$project$Domain$Natives$label(n),
			bx: $author$project$Domain$Natives$target(n),
			bS: '匹'
		};
	};
	return _List_fromArray(
		[
			{bg: plantCover * 100, bF: '水草の被度', bx: 35, bS: '%'},
			nativeGoal(0),
			nativeGoal(5),
			nativeGoal(3),
			nativeGoal(4)
		]);
};
var $author$project$Domain$World$goals = function (w) {
	return $author$project$Domain$Progress$recoveryGoals(
		{
			cT: w.cT,
			cg: $author$project$Domain$World$plantCover(w)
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
		return _Utils_cmp(g.bg, g.bx) > -1;
	});
var $author$project$Domain$World$observe = function (w) {
	return {
		bc: $author$project$Domain$World$totalCaught(w),
		cT: w.cT,
		a$: $author$project$Domain$World$currentPhase(w),
		cg: $author$project$Domain$World$plantCover(w),
		bL: $author$project$Domain$Progress$recovered(
			$author$project$Domain$World$goals(w))
	};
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
var $author$project$Domain$Story$MethodUnlocked = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$CageTrap = 0;
var $author$project$Domain$Management$Catch = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Management$ContinuousTrap = 1;
var $author$project$Domain$Management$Derby = {$: 2};
var $author$project$Domain$Management$DipNet = 1;
var $author$project$Domain$Management$Hands = 0;
var $author$project$Domain$Management$Spade = 2;
var $author$project$Domain$Management$allMethods = _List_fromArray(
	[
		$author$project$Domain$Management$Catch(0),
		$author$project$Domain$Management$Catch(1),
		$author$project$Domain$Management$Derby,
		$author$project$Domain$Management$SetTrap(0),
		$author$project$Domain$Management$Catch(2),
		$author$project$Domain$Management$Kaibori,
		$author$project$Domain$Management$SetTrap(1)
	]);
var $author$project$Domain$Management$unlockAt = function (method) {
	switch (method.$) {
		case 0:
			switch (method.a) {
				case 0:
					var _v1 = method.a;
					return 0;
				case 1:
					var _v2 = method.a;
					return 40;
				default:
					var _v3 = method.a;
					return 1000;
			}
		case 2:
			return 0;
		case 3:
			return 1500;
		default:
			if (!method.a) {
				var _v4 = method.a;
				return 500;
			} else {
				var _v5 = method.a;
				return 2000;
			}
	}
};
var $author$project$Domain$Management$unlocked = F2(
	function (caught, method) {
		return _Utils_cmp(
			caught,
			$author$project$Domain$Management$unlockAt(method)) > -1;
	});
var $author$project$Domain$World$unlockStories = F2(
	function (before, after) {
		return A2(
			$elm$core$List$map,
			$author$project$Domain$Story$MethodUnlocked,
			A2(
				$elm$core$List$filter,
				function (m) {
					return (!A2($author$project$Domain$Management$unlocked, before, m)) && A2($author$project$Domain$Management$unlocked, after, m);
				},
				$author$project$Domain$Management$allMethods));
	});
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
var $author$project$Domain$World$waterTemperature = function (w) {
	return $author$project$Domain$Calendar$waterTemperature(w.j);
};
var $author$project$Domain$World$when = F2(
	function (cond, s) {
		return cond ? _List_fromArray(
			[s]) : _List_Nil;
	});
var $author$project$Domain$Story$YearEnded = function (a) {
	return {$: 23, a: a};
};
var $author$project$Domain$World$loopDays = function (w) {
	var n = $author$project$Domain$WaterDict$size(w.bR);
	return (!n) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(
		n / $author$project$Domain$Management$roundsPerDay(w.m));
};
var $author$project$Domain$World$yearReview = function (w) {
	var d = $author$project$Domain$Calendar$daysElapsed(w.j);
	if ((d > 0) && (!A2($elm$core$Basics$modBy, 365, d))) {
		var c1 = w.bc;
		var c0 = w.au.bc;
		var diff = function (f) {
			return $elm$core$Basics$round(
				f(c1) - f(c0));
		};
		return _List_fromArray(
			[
				$author$project$Domain$Story$YearEnded(
				{
					cE: A2(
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
										return $.al;
									})),
								_Utils_Tuple2(
								'たも網',
								diff(
									function ($) {
										return $.an;
									})),
								_Utils_Tuple2(
								'釣り大会',
								diff(
									function ($) {
										return $.aj;
									})),
								_Utils_Tuple2(
								'罠',
								diff(
									function ($) {
										return $.bR;
									})),
								_Utils_Tuple2(
								'巣穴掘り',
								diff(
									function ($) {
										return $.ai;
									})),
								_Utils_Tuple2(
								'池干し',
								diff(
									function ($) {
										return $.am;
									}))
							])),
					bc: $elm$core$Basics$round(
						$author$project$Domain$World$totalCaught(w) - (((((c0.al + c0.an) + c0.aj) + c0.bR) + c0.am) + c0.ai)),
					bZ: w.au.aY,
					n: $author$project$Domain$World$yearMark(w),
					b9: $author$project$Domain$World$loopDays(w),
					t: w.au.a_,
					cz: (d / 365) | 0
				})
			]);
	} else {
		return _List_Nil;
	}
};
var $author$project$Domain$World$narrate = F3(
	function (before, w, extra) {
		var totals = $author$project$Domain$World$crayfishTotals(w);
		var temperature = $author$project$Domain$World$waterTemperature(w);
		var repeatable = function (s) {
			return $author$project$Domain$Story$recurrence(s) === 1;
		};
		var doy = $author$project$Domain$Calendar$dayOfYear(w.j);
		var after = $author$project$Domain$World$observe(w);
		var candidates = $elm$core$List$concat(
			_List_fromArray(
				[
					A2($author$project$Domain$World$unlockStories, before.bc, after.bc),
					A2($author$project$Domain$World$when, (temperature < 10) && (doy > 300), $author$project$Domain$Story$WinterDormancy),
					A2($author$project$Domain$World$when, (temperature > 15) && ((doy > 60) && (doy < 180)), $author$project$Domain$Story$SpringAwakening),
					A2($author$project$Domain$World$when, doy === 245, $author$project$Domain$Story$BroodingInBurrows),
					A2($author$project$Domain$World$when, doy === 276, $author$project$Domain$Story$JuvenileRelease),
					A2(
					$author$project$Domain$World$when,
					(_Utils_cmp(totals.cA, 0.5 * w.cO) < 0) && ((_Utils_cmp(totals.aV, 2.5 * totals.cA) > 0) && (!$author$project$Domain$Crayfish$isBreedingRelease(doy))),
					$author$project$Domain$Story$Compensation),
					A2($author$project$Domain$World$when, (after.a$ === 2) || (after.a$ === 3), $author$project$Domain$Story$LowDensityReached),
					A2($author$project$Domain$World$when, after.cg >= 0.15, $author$project$Domain$Story$PlantsReturning),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$Calendar$daysElapsed(w.j) >= 20) && ($author$project$Domain$World$transparency(w) < 40),
					$author$project$Domain$Story$MurkyWater),
					A2(
					$author$project$Domain$World$when,
					($author$project$Domain$World$transparency(w) >= 80) && ((temperature >= 20) && (A2($elm$core$List$member, $author$project$Domain$Story$MurkyWater, w.z) && _Utils_eq(w.bU, $author$project$Domain$Water$Full))),
					$author$project$Domain$Story$WaterClearing),
					A2(
					$author$project$Domain$World$when,
					A2($author$project$Domain$Natives$get, 5, after.cT) >= 500,
					$author$project$Domain$Story$DragonflyBoom),
					A2($author$project$Domain$World$when, after.a$ === 3, $author$project$Domain$Story$EradicationAchieved),
					A2($author$project$Domain$World$when, after.bL, $author$project$Domain$Story$EcosystemRecovered),
					A2(
					$elm$core$List$map,
					$author$project$Domain$Story$NativeLost,
					A2(
						$elm$core$List$filter,
						function (n) {
							return (A2($author$project$Domain$Natives$get, n, before.cT) > 0) && (A2($author$project$Domain$Natives$get, n, after.cT) <= 0);
						},
						$author$project$Domain$Natives$all)),
					$author$project$Domain$World$yearReview(w)
				]));
		var fresh = A2(
			$elm$core$List$filter,
			function (s) {
				return repeatable(s) || (!A2($elm$core$List$member, s, w.z));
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
						z: _Utils_ap(
							w.z,
							A2(
								$elm$core$List$filter,
								A2($elm$core$Basics$composeL, $elm$core$Basics$not, repeatable),
								fresh))
					}),
				stories),
			stories);
	});
var $author$project$Domain$Management$chargeOf = F2(
	function (charged, crew) {
		if (!charged) {
			return crew.bh;
		} else {
			return crew.bi;
		}
	});
var $author$project$Domain$Management$rechargeSpeed = function (crew) {
	return 0.55 + (0.15 * crew.by);
};
var $author$project$Domain$Management$setCharge = F3(
	function (charged, c, crew) {
		if (!charged) {
			return _Utils_update(
				crew,
				{bh: c});
		} else {
			return _Utils_update(
				crew,
				{bi: c});
		}
	});
var $author$project$Domain$Management$recharge = function (crew) {
	var speed = $author$project$Domain$Management$rechargeSpeed(crew);
	var step = F2(
		function (charged, acc) {
			var spec = $author$project$Domain$Management$chargeSpec(charged);
			var c = A2($author$project$Domain$Management$chargeOf, charged, crew);
			if (_Utils_cmp(c.X, spec.aD) > -1) {
				return acc;
			} else {
				var p = c.aF + (speed / spec.a1);
				return (p >= 1) ? A3(
					$author$project$Domain$Management$setCharge,
					charged,
					{
						aF: (_Utils_cmp(c.X + 1, spec.aD) > -1) ? 0 : (p - 1),
						X: c.X + 1
					},
					acc) : A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{aF: p}),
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
var $author$project$Domain$Management$Rest = {$: 4};
var $author$project$Domain$Management$boonWeight = function (boon) {
	switch (boon.$) {
		case 0:
			switch (boon.a.$) {
				case 0:
					return 4;
				case 1:
					var _v1 = boon.a;
					return 2;
				default:
					var _v2 = boon.a;
					return 2;
			}
		case 1:
			switch (boon.a.$) {
				case 0:
					var _v3 = boon.a;
					return 4;
				case 1:
					var _v4 = boon.a;
					return 3;
				default:
					return 2;
			}
		case 2:
			return 2.5;
		case 3:
			if (!boon.a) {
				var _v5 = boon.a;
				return 3;
			} else {
				var _v6 = boon.a;
				return 1.5;
			}
		default:
			return 1;
	}
};
var $author$project$Domain$World$drawBoons = F2(
	function (n, pool) {
		if (pool.b) {
			var first = pool.a;
			var rest = pool.b;
			return (n <= 0) ? $elm$random$Random$constant(_List_Nil) : A2(
				$elm$random$Random$andThen,
				function (b) {
					return A2(
						$elm$random$Random$map,
						$elm$core$List$cons(b),
						A2(
							$author$project$Domain$World$drawBoons,
							n - 1,
							A2(
								$elm$core$List$filter,
								$elm$core$Basics$neq(b),
								pool)));
				},
				A2(
					$elm$random$Random$weighted,
					_Utils_Tuple2(
						$author$project$Domain$Management$boonWeight(first),
						first),
					A2(
						$elm$core$List$map,
						function (b) {
							return _Utils_Tuple2(
								$author$project$Domain$Management$boonWeight(b),
								b);
						},
						rest)));
		} else {
			return $elm$random$Random$constant(_List_Nil);
		}
	});
var $author$project$Domain$Management$AddSpade = 1;
var $author$project$Domain$Management$CarpStocking = 1;
var $author$project$Domain$Management$Conversion = {$: 1};
var $author$project$Domain$Management$CrewCard = {$: 2};
var $author$project$Domain$Management$DerbyNow = 0;
var $author$project$Domain$Management$EventCard = function (a) {
	return {$: 3, a: a};
};
var $author$project$Domain$Management$Evolve = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Management$GearUp = function (a) {
	return {$: 2, a: a};
};
var $author$project$Domain$Management$MoreTraps = {$: 0};
var $author$project$Domain$Management$Sharpen = {$: 1};
var $author$project$Domain$Management$SharpenSpade = {$: 2};
var $author$project$Domain$Management$ToDipNet = 0;
var $author$project$Domain$Management$ToolCard = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$Management$TrapCard = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$BetterBait = 0;
var $author$project$Domain$Management$BiggerCage = 1;
var $author$project$Domain$Management$allUpgrades = _List_fromArray(
	[0, 1]);
var $author$project$Domain$World$patchAt = F2(
	function (c, w) {
		return A2($author$project$Domain$WaterMap$get, c, w.c);
	});
var $author$project$Domain$World$conversionTarget = function (w) {
	return A2(
		$elm$core$Maybe$map,
		$elm$core$Tuple$second,
		$elm$core$List$head(
			A2(
				$elm$core$List$sortBy,
				A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $elm$core$Basics$negate),
				A2(
					$elm$core$List$map,
					function (_v1) {
						var c = _v1.a;
						var t = _v1.b;
						return _Utils_Tuple2(
							$author$project$Domain$Crayfish$adultsTotal(
								A2($author$project$Domain$World$patchAt, c, w).b),
							_Utils_Tuple2(c, t));
					},
					A2(
						$elm$core$List$filter,
						function (_v0) {
							var t = _v0.b;
							return !$author$project$Domain$Trap$kind(t);
						},
						$author$project$Domain$WaterDict$toList(w.bR))))));
};
var $author$project$Domain$Management$OutOfSeason = function (a) {
	return {$: 2, a: a};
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
var $author$project$Domain$Management$Locked = function (a) {
	return {$: 0, a: a};
};
var $author$project$Domain$World$requireUnlocked = F2(
	function (method, w) {
		return A2(
			$author$project$Domain$Management$unlocked,
			$author$project$Domain$World$totalCaught(w),
			method) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err(
			$author$project$Domain$Management$Locked(method));
	});
var $author$project$Domain$Management$WaterBusy = {$: 3};
var $author$project$Domain$World$requireWaterFull = function (w) {
	return _Utils_eq(w.bU, $author$project$Domain$Water$Full) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err($author$project$Domain$Management$WaterBusy);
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
var $author$project$Domain$Management$NoCharge = F2(
	function (a, b) {
		return {$: 1, a: a, b: b};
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
			return (c.X > 0) ? $elm$core$Result$Ok(
				A3(
					$author$project$Domain$Management$setCharge,
					charged,
					_Utils_update(
						c,
						{X: c.X - 1}),
					crew)) : $elm$core$Result$Err(
				A2(
					$author$project$Domain$Management$NoCharge,
					method,
					((1 - c.aF) * $author$project$Domain$Management$chargeSpec(charged).a1) / $author$project$Domain$Management$rechargeSpeed(crew)));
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
					{m: crew});
			},
			A2($author$project$Domain$Management$useCharge, method, w.m));
	});
var $author$project$Domain$World$derbyReady = function (w) {
	return A2(
		$elm$core$Result$andThen,
		function (_v2) {
			return A2($author$project$Domain$World$withCharge, $author$project$Domain$Management$Derby, w);
		},
		A2(
			$elm$core$Result$andThen,
			function (_v1) {
				return ($author$project$Domain$Crayfish$activity(
					$author$project$Domain$World$waterTemperature(w)) < 0.3) ? $elm$core$Result$Err(
					$author$project$Domain$Management$OutOfSeason('水温が低く、ザリガニが釣れない季節です（春〜秋に開催しましょう）')) : $elm$core$Result$Ok(0);
			},
			A2(
				$elm$core$Result$andThen,
				function (_v0) {
					return $author$project$Domain$World$requireWaterFull(w);
				},
				A2($author$project$Domain$World$requireUnlocked, $author$project$Domain$Management$Derby, w))));
};
var $author$project$Domain$Management$maxTraps = 30;
var $elm$core$Result$toMaybe = function (result) {
	if (!result.$) {
		var v = result.a;
		return $elm$core$Maybe$Just(v);
	} else {
		return $elm$core$Maybe$Nothing;
	}
};
var $author$project$Domain$Management$toolMaxLevel = 5;
var $author$project$Domain$Management$upgradeLevel = F2(
	function (u, gear) {
		if (!u) {
			return gear.aP;
		} else {
			return gear.B;
		}
	});
var $author$project$Domain$Management$upgradeMax = 3;
var $author$project$Domain$World$eligibleBoons = function (w) {
	var onlyIf = F2(
		function (cond, boon) {
			return cond ? _List_fromArray(
				[boon]) : _List_Nil;
		});
	var hasTraps = (w.k.B + w.k.aT) > 0;
	var has = function (method) {
		return A2(
			$author$project$Domain$Management$unlocked,
			$author$project$Domain$World$totalCaught(w),
			method);
	};
	var trapCards = $elm$core$List$concat(
		_List_fromArray(
			[
				A2(
				onlyIf,
				has(
					$author$project$Domain$Management$SetTrap(0)) && (_Utils_cmp(w.k.B + w.k.aT, $author$project$Domain$Management$maxTraps) < 0),
				$author$project$Domain$Management$MoreTraps),
				A2(
				onlyIf,
				has(
					$author$project$Domain$Management$SetTrap(1)) && (!_Utils_eq(
					$author$project$Domain$World$conversionTarget(w),
					$elm$core$Maybe$Nothing)),
				$author$project$Domain$Management$Conversion),
				hasTraps ? A2(
				$elm$core$List$map,
				$author$project$Domain$Management$GearUp,
				A2(
					$elm$core$List$filter,
					function (u) {
						return _Utils_cmp(
							A2($author$project$Domain$Management$upgradeLevel, u, w.az),
							$author$project$Domain$Management$upgradeMax) < 0;
					},
					$author$project$Domain$Management$allUpgrades)) : _List_Nil
			]));
	var g = w.x;
	var toolCards = $elm$core$List$concat(
		_List_fromArray(
			[
				A2(
				onlyIf,
				has(
					$author$project$Domain$Management$Catch(1)) && (!g.b5),
				$author$project$Domain$Management$Evolve(0)),
				A2(
				onlyIf,
				has(
					$author$project$Domain$Management$Catch(2)) && _Utils_eq(g.bN, $elm$core$Maybe$Nothing),
				$author$project$Domain$Management$Evolve(1)),
				A2(
				onlyIf,
				_Utils_cmp(g.bG, $author$project$Domain$Management$toolMaxLevel) < 0,
				$author$project$Domain$Management$Sharpen),
				A2(
				onlyIf,
				_Utils_cmp(
					A2($elm$core$Maybe$withDefault, $author$project$Domain$Management$toolMaxLevel, g.bN),
					$author$project$Domain$Management$toolMaxLevel) < 0,
				$author$project$Domain$Management$SharpenSpade)
			]));
	var crowded = function () {
		var _v0 = $author$project$Domain$World$currentPhase(w);
		switch (_v0) {
			case 0:
				return true;
			case 1:
				return true;
			default:
				return false;
		}
	}();
	var eventCards = $elm$core$List$concat(
		_List_fromArray(
			[
				A2(
				onlyIf,
				has($author$project$Domain$Management$Derby) && ((!_Utils_eq(
					$elm$core$Result$toMaybe(
						$author$project$Domain$World$derbyReady(w)),
					$elm$core$Maybe$Nothing)) && crowded),
				0),
				A2(
				onlyIf,
				_Utils_eq(w.bU, $author$project$Domain$Water$Full),
				1)
			]));
	var crewCards = A2(
		onlyIf,
		(_Utils_cmp(w.m.by, $author$project$Domain$Management$maxVolunteers) < 0) && (hasTraps || (has($author$project$Domain$Management$Derby) || (!_Utils_eq(g.bN, $elm$core$Maybe$Nothing)))),
		$author$project$Domain$Management$CrewCard);
	return _Utils_ap(
		A2($elm$core$List$map, $author$project$Domain$Management$ToolCard, toolCards),
		_Utils_ap(
			A2($elm$core$List$map, $author$project$Domain$Management$TrapCard, trapCards),
			_Utils_ap(
				crewCards,
				A2($elm$core$List$map, $author$project$Domain$Management$EventCard, eventCards))));
};
var $author$project$Domain$World$isDebut = F2(
	function (boon, w) {
		_v0$4:
		while (true) {
			switch (boon.$) {
				case 0:
					if (!boon.a.$) {
						return true;
					} else {
						break _v0$4;
					}
				case 1:
					switch (boon.a.$) {
						case 0:
							var _v1 = boon.a;
							return !(w.k.B + w.k.aT);
						case 1:
							var _v2 = boon.a;
							return !w.k.aT;
						default:
							break _v0$4;
					}
				case 3:
					if (!boon.a) {
						var _v3 = boon.a;
						return true;
					} else {
						break _v0$4;
					}
				default:
					break _v0$4;
			}
		}
		return false;
	});
var $author$project$Domain$Management$levelAt = function (level) {
	return $elm$core$List$sum(
		A2(
			$elm$core$List$map,
			function (k) {
				return 10 + (15 * (k - 1));
			},
			A2($elm$core$List$range, 1, level - 1)));
};
var $author$project$Domain$Management$levelOf = function (caught) {
	var go = function (level) {
		go:
		while (true) {
			if (_Utils_cmp(
				$author$project$Domain$Management$levelAt(level + 1),
				caught) < 1) {
				var $temp$level = level + 1;
				level = $temp$level;
				continue go;
			} else {
				return level;
			}
		}
	};
	return go(1);
};
var $author$project$Domain$World$level = function (w) {
	return $author$project$Domain$Management$levelOf(w.a7);
};
var $author$project$Domain$World$refreshOffer = function (w) {
	if (_Utils_eq(w.aE, $elm$core$Maybe$Nothing) && (_Utils_cmp(
		$author$project$Domain$World$level(w),
		w.aS) > 0)) {
		var eligible = $author$project$Domain$World$eligibleBoons(w);
		var debuts = A2(
			$elm$core$List$take,
			3,
			A2(
				$elm$core$List$filter,
				function (b) {
					return A2($author$project$Domain$World$isDebut, b, w) && (!A2($elm$core$List$member, b, w.aH));
				},
				eligible));
		var _v0 = A2(
			$elm$random$Random$step,
			A2(
				$author$project$Domain$World$drawBoons,
				3 - $elm$core$List$length(debuts),
				A2(
					$elm$core$List$filter,
					function (b) {
						return !A2($elm$core$List$member, b, debuts);
					},
					eligible)),
			w.cq);
		var drawn = _v0.a;
		var seed = _v0.b;
		var cards = _Utils_ap(debuts, drawn);
		return _Utils_update(
			w,
			{
				aE: $elm$core$Maybe$Just(
					($elm$core$List$length(cards) < 2) ? _Utils_ap(
						cards,
						_List_fromArray(
							[$author$project$Domain$Management$Rest])) : cards),
				cq: seed,
				aH: _Utils_ap(
					w.aH,
					A2(
						$elm$core$List$filter,
						function (b) {
							return !A2($elm$core$List$member, b, w.aH);
						},
						cards))
			});
	} else {
		return w;
	}
};
var $author$project$Domain$World$KaiboriPlan = 0;
var $author$project$Domain$Story$KaiboriStarted = {$: 9};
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
var $author$project$Domain$World$startKaibori = function (w) {
	return A2(
		$elm$core$Result$map,
		function (_v2) {
			return _Utils_Tuple2(
				_Utils_update(
					w,
					{
						aB: 0,
						aX: A2(
							$elm$core$List$cons,
							$author$project$Domain$Calendar$gameYear(w.j),
							w.aX),
						bU: $author$project$Domain$Water$Draining(0)
					}),
				_List_fromArray(
					[$author$project$Domain$Story$KaiboriStarted]));
		},
		A2(
			$elm$core$Result$andThen,
			function (_v1) {
				return A2(
					$elm$core$List$member,
					$author$project$Domain$Calendar$gameYear(w.j),
					w.aX) ? $elm$core$Result$Err(
					$author$project$Domain$Management$OutOfSeason('池干しは1シーズンに1回までです。池の生きものや農業への影響も考えましょう')) : $elm$core$Result$Ok(0);
			},
			A2(
				$elm$core$Result$andThen,
				function (_v0) {
					return $author$project$Domain$Water$kaiboriSeason(w.j) ? $elm$core$Result$Ok(0) : $elm$core$Result$Err(
						$author$project$Domain$Management$OutOfSeason('池干しは、農業用水を使わない10月中旬〜2月にしかできません'));
				},
				$author$project$Domain$World$requireWaterFull(w))));
};
var $author$project$Domain$World$refreshPlan = function (w) {
	var year = $author$project$Domain$Calendar$gameYear(w.j);
	return (_Utils_eq(w.ap, $elm$core$Maybe$Nothing) && (A2(
		$author$project$Domain$Management$unlocked,
		$author$project$Domain$World$totalCaught(w),
		$author$project$Domain$Management$Kaibori) && ((!A2($elm$core$List$member, year, w.aW)) && (!_Utils_eq(
		$elm$core$Result$toMaybe(
			$author$project$Domain$World$startKaibori(w)),
		$elm$core$Maybe$Nothing))))) ? _Utils_update(
		w,
		{
			aW: A2($elm$core$List$cons, year, w.aW),
			ap: $elm$core$Maybe$Just(0)
		}) : w;
};
var $author$project$Domain$Calendar$isWeekStart = function (_v0) {
	var d = _v0;
	return !A2($elm$core$Basics$modBy, 7, d);
};
var $author$project$Domain$World$weekly = function (w) {
	if ($author$project$Domain$Calendar$isWeekStart(w.j)) {
		var cpue = (w.Y.aK > 0) ? $elm$core$Maybe$Just(w.Y.aR / w.Y.aK) : $elm$core$Maybe$Nothing;
		return $author$project$Domain$World$recordSnapshot(
			_Utils_update(
				w,
				{
					av: cpue,
					Y: {aR: 0, aK: 0}
				}));
	} else {
		return w;
	}
};
var $author$project$Domain$World$step = function (world) {
	var before = $author$project$Domain$World$observe(world);
	var _v0 = A2(
		$elm$core$Tuple$mapFirst,
		$author$project$Domain$World$crewRounds,
		$author$project$Domain$World$stepEcology(world));
	var w1 = _v0.a;
	var ecoStories = _v0.b;
	var w2 = $author$project$Domain$World$weekly(
		_Utils_update(
			w1,
			{
				m: $author$project$Domain$Management$recharge(w1.m),
				aa: $author$project$Domain$Disturbance$calmDown(w1.aa)
			}));
	return A2(
		$elm$core$Tuple$mapFirst,
		A2(
			$elm$core$Basics$composeR,
			$author$project$Domain$World$gainXp(world),
			A2($elm$core$Basics$composeR, $author$project$Domain$World$refreshOffer, $author$project$Domain$World$refreshPlan)),
		A3($author$project$Domain$World$narrate, before, w2, ecoStories));
};
var $author$project$Main$advance = F2(
	function (dt, model) {
		if ($author$project$Main$running(model)) {
			var loop = F2(
				function (n, m) {
					loop:
					while (true) {
						if ((n <= 0) || ((!$elm$core$List$isEmpty(m.w)) || (!_Utils_eq(m.a.aE, $elm$core$Maybe$Nothing)))) {
							return m;
						} else {
							var _v0 = $author$project$Domain$World$step(m.a);
							var world = _v0.a;
							var stories = _v0.b;
							var $temp$n = n - 1,
								$temp$m = A2(
								$author$project$Main$receive,
								stories,
								_Utils_update(
									m,
									{a: world}));
							n = $temp$n;
							m = $temp$m;
							continue loop;
						}
					}
				});
			var acc = model.A + ((A2($elm$core$Basics$min, 250, dt) / 1000) * $author$project$Main$daysPerSecond(model.af));
			var steps = $elm$core$Basics$floor(acc);
			return A2(
				loop,
				steps,
				_Utils_update(
					model,
					{A: acc - steps}));
		} else {
			return model;
		}
	});
var $author$project$Main$age = F2(
	function (dt, model) {
		return _Utils_update(
			model,
			{
				J: A2(
					$elm$core$List$filter,
					function (p) {
						return p.g < 1500;
					},
					A2(
						$elm$core$List$map,
						function (p) {
							return _Utils_update(
								p,
								{g: p.g + dt});
						},
						model.J)),
				v: A2(
					$elm$core$Maybe$andThen,
					function (t) {
						return (t.g > 3500) ? $elm$core$Maybe$Nothing : $elm$core$Maybe$Just(t);
					},
					A2(
						$elm$core$Maybe$map,
						function (t) {
							return _Utils_update(
								t,
								{g: t.g + dt});
						},
						model.v))
			});
	});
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
var $author$project$Domain$Story$CarpReleased = {$: 12};
var $author$project$Domain$Management$NoOffer = {$: 9};
var $author$project$Domain$Management$NoRoom = {$: 10};
var $author$project$Domain$Management$NoSpareTrap = function (a) {
	return {$: 4, a: a};
};
var $author$project$Domain$Management$NoTrapHere = {$: 7};
var $author$project$Domain$Management$NotSubmerged = {$: 5};
var $author$project$Domain$Management$PlaceTrap = function (a) {
	return {$: 1, a: a};
};
var $author$project$Domain$Management$TrapAlreadyThere = {$: 8};
var $author$project$Domain$Crayfish$brooding = function (c) {
	return A2(
		$author$project$Domain$Crayfish$get,
		$author$project$Domain$Crayfish$Brooding(0),
		c) + A2(
		$author$project$Domain$Crayfish$get,
		$author$project$Domain$Crayfish$Brooding(1),
		c);
};
var $author$project$Domain$World$burrowedAt = F2(
	function (i, w) {
		var c = A2($author$project$Domain$World$patchAt, i, w).b;
		return $author$project$Domain$Crayfish$burrowed(c) + $author$project$Domain$Crayfish$brooding(c);
	});
var $author$project$Domain$Management$OutOfReach = {$: 6};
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
	return $author$project$Domain$Water$drawdown(w.bU);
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
var $author$project$Domain$Management$gatherLevel = F2(
	function (tool, g) {
		if (tool === 2) {
			return A2($elm$core$Maybe$withDefault, 1, g.bN);
		} else {
			return g.bG;
		}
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
				{bY: x, cP: x});
		};
		var _v0 = _Utils_Tuple2(tool, foot);
		if (_v0.b.$ === 1) {
			switch (_v0.a) {
				case 0:
					var _v1 = _v0.a;
					var _v2 = _v0.b;
					return $elm$core$Maybe$Just(
						{bY: 0.6, cP: 0.4});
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
						{bY: 0.35, cP: 0.2}) : $elm$core$Maybe$Nothing;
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
var $author$project$Domain$Management$toolPower = function (level) {
	return 1 + (0.5 * (level - 1));
};
var $author$project$Domain$World$catchAround = F3(
	function (tool, center, w) {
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
				var k = (1 - (0.5 * p.bJ)) * (0.5 + (0.5 * act));
				var c = p.b;
				var found = function () {
					if (tool === 2) {
						return A2(
							$author$project$Domain$Crayfish$map,
							F2(
								function (cl, v) {
									return (v * $author$project$Domain$Crayfish$digRate(cl)) * eff.bY;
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
					$author$project$Domain$Management$pickCap(tool) * $author$project$Domain$Management$toolPower(
						A2($author$project$Domain$Management$gatherLevel, tool, w.x)),
					A2($author$project$Domain$Disturbance$catchability, wc, w.aa),
					found);
				return _Utils_Tuple2(
					A3(
						$author$project$Domain$WaterMap$set,
						wc,
						_Utils_update(
							p,
							{
								b: A2($author$project$Domain$Crayfish$sub, c, caught)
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
				_Utils_Tuple2(w.c, 0),
				reachable);
			var patches = _v0.a;
			var got = _v0.b;
			return $elm$core$Result$Ok(
				_Utils_update(
					w,
					{
						bc: A3(
							$author$project$Domain$World$tally,
							$author$project$Domain$Management$Catch(tool),
							got,
							w.bc),
						aa: A2(
							$author$project$Domain$Disturbance$disturb,
							A2($elm$core$List$map, $elm$core$Tuple$first, reachable),
							w.aa),
						c: patches
					}));
		}
	});
var $author$project$Domain$Story$CatchRules = {$: 13};
var $author$project$Domain$World$fishingDerby = function (w) {
	var year = $author$project$Domain$Calendar$gameYear(w.j);
	var dd = $author$project$Domain$World$drawdownNow(w);
	var act = $author$project$Domain$Crayfish$activity(
		$author$project$Domain$World$waterTemperature(w));
	var _v0 = A2(
		$author$project$Domain$World$mapWaterWithCatch,
		F2(
			function (t, p) {
				if ((t.bv !== 2) && (!_Utils_eq(
					A2($author$project$Domain$Pond$footing, dd, t),
					$author$project$Domain$Pond$Exposed))) {
					var c = p.b;
					var caught = function (st) {
						return ((A2(
							$author$project$Domain$Crayfish$get,
							A2($author$project$Domain$Crayfish$Adult, st, 0),
							c) * 0.3) * act) * A3(
							$author$project$Domain$Crayfish$catchRate,
							2,
							{bY: 1, cP: 0},
							A2($author$project$Domain$Crayfish$Adult, st, 0));
					};
					var ca = caught(0) + caught(1);
					return _Utils_Tuple2(
						_Utils_update(
							p,
							{
								b: A3(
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
		w.c);
	var patches = _v0.a;
	var got = _v0.b;
	var joined = ((got >= 30) && (!A2($elm$core$List$member, year, w.aU))) ? _List_fromArray(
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
				bc: A3($author$project$Domain$World$tally, $author$project$Domain$Management$Derby, got, w.bc),
				aU: A2($elm$core$List$cons, year, w.aU),
				c: patches
			}),
		_Utils_ap(
			joined,
			A2($elm$core$List$member, $author$project$Domain$Story$CatchRules, w.z) ? _List_Nil : _List_fromArray(
				[$author$project$Domain$Story$CatchRules])));
};
var $elm$core$Result$withDefault = F2(
	function (def, result) {
		if (!result.$) {
			var a = result.a;
			return a;
		} else {
			return def;
		}
	});
var $author$project$Domain$World$grantEvent = F2(
	function (event, w) {
		if (!event) {
			return A2(
				$elm$core$Result$withDefault,
				_Utils_Tuple2(w, _List_Nil),
				A2(
					$elm$core$Result$map,
					$author$project$Domain$World$fishingDerby,
					$author$project$Domain$World$derbyReady(w)));
		} else {
			return _Utils_Tuple2(
				_Utils_update(
					w,
					{bB: w.bB + 3}),
				_List_fromArray(
					[$author$project$Domain$Story$CarpReleased]));
		}
	});
var $author$project$Domain$Management$Net = 1;
var $author$project$Domain$World$grantTool = F2(
	function (card, w) {
		var up = function (lv) {
			return A2($elm$core$Basics$min, $author$project$Domain$Management$toolMaxLevel, lv + 1);
		};
		var g = w.x;
		switch (card.$) {
			case 0:
				if (!card.a) {
					var _v1 = card.a;
					return _Utils_update(
						w,
						{
							x: _Utils_update(
								g,
								{b5: 1})
						});
				} else {
					var _v2 = card.a;
					return _Utils_update(
						w,
						{
							x: _Utils_update(
								g,
								{
									bN: $elm$core$Maybe$Just(1)
								})
						});
				}
			case 1:
				return _Utils_update(
					w,
					{
						x: _Utils_update(
							g,
							{
								bG: up(g.bG)
							})
					});
			default:
				return _Utils_update(
					w,
					{
						x: _Utils_update(
							g,
							{
								bN: A2($elm$core$Maybe$map, up, g.bN)
							})
					});
		}
	});
var $author$project$Domain$Management$handTool = function (hand) {
	if (!hand) {
		return 0;
	} else {
		return 1;
	}
};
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
var $author$project$Domain$Management$ownedOf = F2(
	function (kind, owned) {
		if (!kind) {
			return owned.B;
		} else {
			return owned.aT;
		}
	});
var $author$project$Domain$World$pickedUp = F2(
	function (i, w) {
		var r = w.W;
		return _Utils_update(
			w,
			{
				W: _Utils_update(
					r,
					{
						aA: A2(
							$elm$core$List$map,
							function (_v0) {
								var c = _v0.a;
								var got = _v0.b;
								return _Utils_eq(c, i) ? _Utils_Tuple2(c, 0) : _Utils_Tuple2(c, got);
							},
							r.aA)
					})
			});
	});
var $author$project$Domain$Management$raise = F2(
	function (u, gear) {
		if (!u) {
			return _Utils_update(
				gear,
				{aP: gear.aP + 1});
		} else {
			return _Utils_update(
				gear,
				{B: gear.B + 1});
		}
	});
var $author$project$Domain$Trap$regear = F2(
	function (gear, _v0) {
		var t = _v0;
		return _Utils_update(
			t,
			{az: gear});
	});
var $author$project$Domain$WaterDict$remove = F2(
	function (c, _v0) {
		var d = _v0;
		return A2(
			$elm$core$Dict$remove,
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
var $author$project$Domain$World$spareSpot = function (w) {
	var placed = A2(
		$elm$core$List$map,
		A2($elm$core$Basics$composeR, $elm$core$Tuple$first, $author$project$Domain$Pond$waterTile),
		$author$project$Domain$WaterDict$toList(w.bR));
	var distance = function (c) {
		var t = $author$project$Domain$Pond$waterTile(c);
		return A2(
			$elm$core$Maybe$withDefault,
			1000,
			$elm$core$List$minimum(
				A2(
					$elm$core$List$map,
					function (p) {
						return A2($elm$core$Basics$pow, p.aM - t.aM, 2) + A2($elm$core$Basics$pow, p.aN - t.aN, 2);
					},
					placed)));
	};
	var dd = $author$project$Domain$World$drawdownNow(w);
	var free = function (c) {
		return (!A2($author$project$Domain$WaterDict$member, c, w.bR)) && (!_Utils_eq(
			A2(
				$author$project$Domain$Pond$footing,
				dd,
				$author$project$Domain$Pond$waterTile(c)),
			$author$project$Domain$Pond$Exposed));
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
					b1: d,
					bv: $author$project$Domain$Pond$waterTile(c).bv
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
var $author$project$Domain$Management$trapsPerBoon = 3;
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
			w.bR);
	});
var $author$project$Domain$Trap$upgrade = function (_v0) {
	var t = _v0;
	return _Utils_update(
		t,
		{ac: 1, ar: 0});
};
var $author$project$Domain$World$applyCommand = F2(
	function (cmd, w) {
		switch (cmd.$) {
			case 0:
				var i = cmd.a;
				var _v10 = function () {
					var _v11 = w.x.bN;
					if (!_v11.$) {
						return (A2($author$project$Domain$World$burrowedAt, i, w) >= 0.5) ? A2(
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
					} else {
						return _Utils_Tuple2(w, false);
					}
				}();
				var dug = _v10.a;
				var didDig = _v10.b;
				var _v12 = A3(
					$author$project$Domain$World$catchAround,
					$author$project$Domain$Management$handTool(w.x.b5),
					i,
					dug);
				if (!_v12.$) {
					var w_ = _v12.a;
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w_, _List_Nil));
				} else {
					var r = _v12.a;
					return didDig ? $elm$core$Result$Ok(
						_Utils_Tuple2(dug, _List_Nil)) : $elm$core$Result$Err(r);
				}
			case 2:
				return A2(
					$elm$core$Result$map,
					function (w_) {
						return _Utils_Tuple2(w_, _List_Nil);
					},
					A2(
						$elm$core$Result$andThen,
						function (_v13) {
							return $author$project$Domain$World$placeSpare(w);
						},
						A2(
							$author$project$Domain$World$requireUnlocked,
							$author$project$Domain$Management$SetTrap(0),
							w)));
			case 1:
				var i = cmd.a;
				return A2(
					$elm$core$Result$andThen,
					function (_v14) {
						var spare = function (kind) {
							return _Utils_cmp(
								A2($author$project$Domain$World$trapsPlaced, kind, w),
								A2($author$project$Domain$Management$ownedOf, kind, w.k)) < 0;
						};
						var place = function (kind) {
							return $elm$core$Result$Ok(
								_Utils_Tuple2(
									_Utils_update(
										w,
										{
											bR: A3(
												$author$project$Domain$WaterDict$insert,
												i,
												A2($author$project$Domain$Trap$set, w.az, kind),
												w.bR)
										}),
									_List_Nil));
						};
						return _Utils_eq(
							A2(
								$author$project$Domain$Pond$footing,
								$author$project$Domain$World$drawdownNow(w),
								$author$project$Domain$Pond$waterTile(i)),
							$author$project$Domain$Pond$Exposed) ? $elm$core$Result$Err($author$project$Domain$Management$NotSubmerged) : (A2($author$project$Domain$WaterDict$member, i, w.bR) ? $elm$core$Result$Err($author$project$Domain$Management$TrapAlreadyThere) : (spare(1) ? place(1) : (spare(0) ? place(0) : $elm$core$Result$Err(
							$author$project$Domain$Management$NoSpareTrap(0)))));
					},
					A2(
						$author$project$Domain$World$requireUnlocked,
						$author$project$Domain$Management$SetTrap(0),
						w));
			case 3:
				var index = cmd.a;
				var _v15 = A2(
					$elm$core$Maybe$andThen,
					A2(
						$elm$core$Basics$composeR,
						$elm$core$List$drop(index),
						$elm$core$List$head),
					w.aE);
				if (!_v15.$) {
					var boon = _v15.a;
					return $elm$core$Result$Ok(
						A2(
							$author$project$Domain$World$grant,
							boon,
							_Utils_update(
								w,
								{aS: w.aS + 1, aE: $elm$core$Maybe$Nothing})));
				} else {
					return $elm$core$Result$Err($author$project$Domain$Management$NoOffer);
				}
			case 4:
				var i = cmd.a;
				var _v16 = A2($author$project$Domain$WaterDict$get, i, w.bR);
				if (!_v16.$) {
					var trap = _v16.a;
					return $elm$core$Result$Ok(
						_Utils_Tuple2(
							A3(
								$author$project$Domain$World$haulAt,
								i,
								trap,
								A2($author$project$Domain$World$pickedUp, i, w)),
							_List_Nil));
				} else {
					return $elm$core$Result$Err($author$project$Domain$Management$NoTrapHere);
				}
			case 6:
				var from = cmd.a;
				var to = cmd.b;
				var _v17 = A2($author$project$Domain$WaterDict$get, from, w.bR);
				if (_v17.$ === 1) {
					return $elm$core$Result$Err($author$project$Domain$Management$NoTrapHere);
				} else {
					var trap = _v17.a;
					return _Utils_eq(from, to) ? $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil)) : (A2($author$project$Domain$WaterDict$member, to, w.bR) ? $elm$core$Result$Err($author$project$Domain$Management$TrapAlreadyThere) : (_Utils_eq(
						A2(
							$author$project$Domain$Pond$footing,
							$author$project$Domain$World$drawdownNow(w),
							$author$project$Domain$Pond$waterTile(to)),
						$author$project$Domain$Pond$Exposed) ? $elm$core$Result$Err($author$project$Domain$Management$NotSubmerged) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{
									bR: A3(
										$author$project$Domain$WaterDict$insert,
										to,
										trap,
										A2($author$project$Domain$WaterDict$remove, from, w.bR))
								}),
							_List_Nil))));
				}
			case 5:
				var i = cmd.a;
				var _v18 = A2($author$project$Domain$WaterDict$get, i, w.bR);
				if (!_v18.$) {
					var trap = _v18.a;
					return $elm$core$Result$Ok(
						_Utils_Tuple2(
							function (w_) {
								return _Utils_update(
									w_,
									{
										bR: A2($author$project$Domain$WaterDict$remove, i, w_.bR)
									});
							}(
								A3(
									$author$project$Domain$World$haulAt,
									i,
									trap,
									A2($author$project$Domain$World$pickedUp, i, w))),
							_List_Nil));
				} else {
					return $elm$core$Result$Err($author$project$Domain$Management$NoTrapHere);
				}
			case 8:
				var yes = cmd.a;
				var _v19 = w.ap;
				if (!_v19.$) {
					var _v20 = _v19.a;
					return yes ? $author$project$Domain$World$startKaibori(
						_Utils_update(
							w,
							{ap: $elm$core$Maybe$Nothing})) : $elm$core$Result$Ok(
						_Utils_Tuple2(
							_Utils_update(
								w,
								{ap: $elm$core$Maybe$Nothing}),
							_List_Nil));
				} else {
					return $elm$core$Result$Ok(
						_Utils_Tuple2(w, _List_Nil));
				}
			default:
				return A2(
					$elm$core$Result$map,
					function (_v21) {
						return _Utils_Tuple2(
							_Utils_update(
								w,
								{bB: w.bB + 3}),
							_List_fromArray(
								[$author$project$Domain$Story$CarpReleased]));
					},
					$author$project$Domain$World$requireWaterFull(w));
		}
	});
var $author$project$Domain$World$grant = F2(
	function (boon, w) {
		switch (boon.$) {
			case 0:
				var toolCard = boon.a;
				return _Utils_Tuple2(
					A2($author$project$Domain$World$grantTool, toolCard, w),
					_List_Nil);
			case 1:
				var trapCard = boon.a;
				return _Utils_Tuple2(
					A2($author$project$Domain$World$grantTrap, trapCard, w),
					_List_Nil);
			case 2:
				var crew = w.m;
				return _Utils_Tuple2(
					_Utils_update(
						w,
						{
							m: _Utils_update(
								crew,
								{
									by: A2($elm$core$Basics$min, $author$project$Domain$Management$maxVolunteers, crew.by + 1)
								})
						}),
					_List_Nil);
			case 3:
				var event = boon.a;
				return A2($author$project$Domain$World$grantEvent, event, w);
			default:
				return _Utils_Tuple2(w, _List_Nil);
		}
	});
var $author$project$Domain$World$grantTrap = F2(
	function (card, w) {
		switch (card.$) {
			case 0:
				var owned = w.k;
				var room = ($author$project$Domain$Management$maxTraps - owned.B) - owned.aT;
				return $author$project$Domain$World$placeSpares(
					_Utils_update(
						w,
						{
							k: _Utils_update(
								owned,
								{
									B: owned.B + A3($elm$core$Basics$clamp, 0, $author$project$Domain$Management$trapsPerBoon, room)
								})
						}));
			case 1:
				var _v6 = $author$project$Domain$World$conversionTarget(w);
				if (!_v6.$) {
					var _v7 = _v6.a;
					var i = _v7.a;
					var trap = _v7.b;
					var owned = w.k;
					return _Utils_update(
						w,
						{
							k: _Utils_update(
								owned,
								{B: owned.B - 1, aT: owned.aT + 1}),
							bR: A3(
								$author$project$Domain$WaterDict$insert,
								i,
								$author$project$Domain$Trap$upgrade(trap),
								w.bR)
						});
				} else {
					return w;
				}
			default:
				var u = card.a;
				var gear = A2($author$project$Domain$Management$raise, u, w.az);
				return _Utils_update(
					w,
					{
						az: gear,
						bR: A2(
							$author$project$Domain$WaterDict$map,
							$author$project$Domain$Trap$regear(gear),
							w.bR)
					});
		}
	});
var $author$project$Domain$World$placeSpare = function (w) {
	var _v1 = _Utils_Tuple2(
		w.bU,
		$author$project$Domain$World$spareSpot(w));
	if (!_v1.a.$) {
		if (!_v1.b.$) {
			var _v2 = _v1.a;
			var c = _v1.b.a;
			return A2(
				$elm$core$Result$map,
				$elm$core$Tuple$first,
				A2(
					$author$project$Domain$World$applyCommand,
					$author$project$Domain$Management$PlaceTrap(c),
					w));
		} else {
			var _v3 = _v1.a;
			var _v4 = _v1.b;
			return $elm$core$Result$Err($author$project$Domain$Management$NoRoom);
		}
	} else {
		return $elm$core$Result$Err($author$project$Domain$Management$WaterBusy);
	}
};
var $author$project$Domain$World$placeSpares = function (w) {
	placeSpares:
	while (true) {
		var _v0 = $author$project$Domain$World$placeSpare(w);
		if (!_v0.$) {
			var w_ = _v0.a;
			var $temp$w = w_;
			w = $temp$w;
			continue placeSpares;
		} else {
			return w;
		}
	}
};
var $author$project$Domain$World$narrateCommand = F3(
	function (before, w, stories) {
		var unlocks = A2(
			$elm$core$List$filter,
			function (s) {
				return !A2($elm$core$List$member, s, w.z);
			},
			A2(
				$author$project$Domain$World$unlockStories,
				before.bc,
				$author$project$Domain$World$totalCaught(w)));
		var all = _Utils_ap(stories, unlocks);
		return _Utils_Tuple2(
			A3(
				$elm$core$List$foldl,
				$author$project$Domain$World$applyStory,
				_Utils_update(
					w,
					{
						z: _Utils_ap(
							w.z,
							_Utils_ap(
								unlocks,
								A2(
									$elm$core$List$filter,
									function (s) {
										return _Utils_eq(s, $author$project$Domain$Story$CarpReleased) || _Utils_eq(s, $author$project$Domain$Story$CatchRules);
									},
									stories)))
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
					A2(
						$elm$core$Basics$composeR,
						$author$project$Domain$World$gainXp(w),
						$author$project$Domain$World$refreshOffer),
					A3($author$project$Domain$World$narrateCommand, before, w_, stories));
			},
			A2($author$project$Domain$World$applyCommand, cmd, w));
	});
var $author$project$Domain$Management$upgradeIcon = function (u) {
	if (!u) {
		return '🐟';
	} else {
		return '🧺';
	}
};
var $author$project$Domain$Management$boonIcon = function (boon) {
	switch (boon.$) {
		case 0:
			switch (boon.a.$) {
				case 0:
					if (!boon.a.a) {
						var _v1 = boon.a.a;
						return '🥅';
					} else {
						var _v2 = boon.a.a;
						return '⛏️';
					}
				case 1:
					var _v3 = boon.a;
					return '✋';
				default:
					var _v4 = boon.a;
					return '⛏️';
			}
		case 1:
			switch (boon.a.$) {
				case 0:
					var _v5 = boon.a;
					return '🪤';
				case 1:
					var _v6 = boon.a;
					return '⚙️';
				default:
					var u = boon.a.a;
					return $author$project$Domain$Management$upgradeIcon(u);
			}
		case 2:
			return '👥';
		case 3:
			if (!boon.a) {
				var _v7 = boon.a;
				return '🎣';
			} else {
				var _v8 = boon.a;
				return '🐟';
			}
		default:
			return '🍙';
	}
};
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
var $author$project$Domain$Management$handLabel = function (hand) {
	return $author$project$Domain$Management$methodLabel(
		$author$project$Domain$Management$Catch(
			$author$project$Domain$Management$handTool(hand)));
};
var $author$project$Domain$World$spareTraps = function (w) {
	return A2(
		$elm$core$Basics$max,
		0,
		(w.k.B + w.k.aT) - $author$project$Domain$WaterDict$size(w.bR));
};
var $author$project$Domain$Management$upgradeLabel = function (u) {
	if (!u) {
		return '餌の改良';
	} else {
		return '大きなかご';
	}
};
var $author$project$Main$boonToast = F3(
	function (boon, gained, world) {
		var head = '⭐ Lv.' + ($elm$core$String$fromInt(world.aS) + (' ' + ($author$project$Domain$Management$boonIcon(boon) + ' ')));
		switch (boon.$) {
			case 0:
				switch (boon.a.$) {
					case 0:
						if (!boon.a.a) {
							var _v1 = boon.a.a;
							return head + 'たも網に持ちかえました。池をクリックすると、たも網ですくいます';
						} else {
							var _v2 = boon.a.a;
							return head + 'シャベルを手に入れました。巣穴のあるマスをクリックすると、先に掘ります';
						}
					case 1:
						var _v3 = boon.a;
						return head + ($author$project$Domain$Management$handLabel(world.x.b5) + ('が Lv.' + ($elm$core$String$fromInt(world.x.bG) + ' になりました')));
					default:
						var _v4 = boon.a;
						return head + ('シャベルが Lv.' + ($elm$core$String$fromInt(
							A2($elm$core$Maybe$withDefault, 1, world.x.bN)) + ' になりました'));
				}
			case 1:
				switch (boon.a.$) {
					case 0:
						var _v5 = boon.a;
						return head + ('かご罠が増え、協力者が池に置きました（置いた罠 ' + ($elm$core$String$fromInt(
							$author$project$Domain$WaterDict$size(world.bR)) + ('個）' + (($author$project$Domain$World$spareTraps(world) > 0) ? ('。置ききれなかった ' + ($elm$core$String$fromInt(
							$author$project$Domain$World$spareTraps(world)) + '個は手元にあります')) : ''))));
					case 1:
						var _v6 = boon.a;
						return head + ('いちばん捕れているかご罠を、連続捕獲装置に改造しました（' + ($elm$core$String$fromInt(world.k.aT) + '個）'));
					default:
						var u = boon.a.a;
						return head + ($author$project$Domain$Management$upgradeLabel(u) + ('を ' + ($elm$core$String$fromInt(
							A2($author$project$Domain$Management$upgradeLevel, u, world.az)) + '段目にしました')));
				}
			case 2:
				return head + ('観察会を開き、協力者が ' + ($elm$core$String$fromInt(world.m.by) + '人になりました'));
			case 3:
				if (!boon.a) {
					var _v7 = boon.a;
					return head + ('釣り大会で ' + ($elm$core$String$fromInt(
						$elm$core$Basics$round(gained)) + ' 匹釣れました'));
				} else {
					var _v8 = boon.a;
					return head + ('コイを3匹放流しました（池のコイ ' + ($elm$core$String$fromInt(world.bB) + '匹）'));
				}
			default:
				return head + 'ひと休みしました';
		}
	});
var $author$project$Domain$Management$trapLabel = function (kind) {
	if (!kind) {
		return 'かご罠';
	} else {
		return '連続捕獲装置';
	}
};
var $author$project$Domain$Management$refusalText = function (r) {
	switch (r.$) {
		case 0:
			var method = r.a;
			return $author$project$Domain$Management$methodLabel(method) + ('はまだ使えません（累計' + ($elm$core$String$fromInt(
				$author$project$Domain$Management$unlockAt(method)) + '匹からレベルアップのカードに出ます）'));
		case 9:
			return '選べるカードがありません';
		case 10:
			return '罠を置ける空いた場所がありません';
		case 1:
			var method = r.a;
			var days = r.b;
			return $author$project$Domain$Management$methodLabel(method) + ('は準備中です（あと約' + ($elm$core$String$fromInt(
				A2(
					$elm$core$Basics$max,
					1,
					$elm$core$Basics$ceiling(days))) + '日）。協力者が増えると準備が速くなります'));
		case 2:
			var why = r.a;
			return why;
		case 3:
			return '池干しの最中（水抜き・干し上げ・注水）はできません。満水に戻ってからにしましょう';
		case 4:
			var kind = r.a;
			return '持っている' + ($author$project$Domain$Management$trapLabel(kind) + 'はすべて置いています（レベルアップのカードで増やせます）');
		case 5:
			return '水がない場所には罠を置けません';
		case 6:
			return 'ここは深すぎて届きません';
		case 7:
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
					{b1: d, bv: t.bv}));
		} else {
			return '干上がっている';
		}
	});
var $author$project$View$PondView$uncollected = F3(
	function (progress, world, c) {
		var legs = $elm$core$List$length(world.W.aA);
		return $elm$core$List$sum(
			A2(
				$elm$core$List$map,
				function (_v2) {
					var _v3 = _v2.b;
					var got = _v3.b;
					return got;
				},
				A2(
					$elm$core$List$filter,
					function (_v0) {
						var i = _v0.a;
						var _v1 = _v0.b;
						var hc = _v1.a;
						return _Utils_eq(hc, c) && (_Utils_cmp(progress * legs, i + 1) < 0);
					},
					A2($elm$core$List$indexedMap, $elm$core$Tuple$pair, world.W.aA))));
	});
var $author$project$Domain$World$wariness = F2(
	function (c, w) {
		return A2($author$project$Domain$Disturbance$catchability, c, w.aa);
	});
var $author$project$Main$command = F3(
	function (cmd, popupCell, model) {
		var _v0 = A2($author$project$Domain$World$apply, cmd, model.a);
		if (!_v0.$) {
			var _v1 = _v0.a;
			var world = _v1.a;
			var stories = _v1.b;
			var missText = function (cell) {
				if (cmd.$ === 4) {
					return '空っぽ…';
				} else {
					return (A2($author$project$Domain$World$wariness, cell, model.a) < 0.6) ? '警戒して隠れた…' : '逃げられた…';
				}
			};
			var early = function () {
				switch (cmd.$) {
					case 4:
						var c = cmd.a;
						return A3($author$project$View$PondView$uncollected, model.A, model.a, c);
					case 5:
						var c = cmd.a;
						return A3($author$project$View$PondView$uncollected, model.A, model.a, c);
					default:
						return 0;
				}
			}();
			var gained = ($author$project$Domain$World$totalCaught(world) - $author$project$Domain$World$totalCaught(model.a)) + early;
			var popups = function () {
				var _v3 = _Utils_Tuple2(cmd, popupCell);
				if (!_v3.b.$) {
					var cell = _v3.b.a;
					return A2(
						$elm$core$List$cons,
						{
							g: 0,
							b_: $author$project$Domain$Pond$cellOf(cell),
							u: (gained >= 0.5) ? ('+' + ($elm$core$String$fromInt(
								$elm$core$Basics$round(gained)) + '匹')) : missText(cell)
						},
						model.J);
				} else {
					var _v4 = _v3.b;
					return model.J;
				}
			}();
			var toast = function () {
				_v2$6:
				while (true) {
					switch (cmd.$) {
						case 8:
							if (!cmd.a) {
								return $elm$core$Maybe$Just(
									{g: 0, u: '🚰 今年の池干しは見送りました'});
							} else {
								break _v2$6;
							}
						case 3:
							var i = cmd.a;
							return A2(
								$elm$core$Maybe$map,
								function (boon) {
									return {
										g: 0,
										u: A3($author$project$Main$boonToast, boon, gained, world)
									};
								},
								A2(
									$elm$core$Maybe$andThen,
									A2(
										$elm$core$Basics$composeR,
										$elm$core$List$drop(i),
										$elm$core$List$head),
									model.a.aE));
						case 2:
							return $elm$core$Maybe$Just(
								{
									g: 0,
									u: '手元の罠を置きました（' + ($elm$core$String$fromInt(
										$author$project$Domain$World$spareTraps(world)) + '個残り）')
								});
						case 1:
							var c = cmd.a;
							return $elm$core$Maybe$Just(
								{
									g: 0,
									u: A2(
										$elm$core$Maybe$withDefault,
										'罠',
										A2(
											$elm$core$Maybe$map,
											A2($elm$core$Basics$composeR, $author$project$Domain$Trap$kind, $author$project$Domain$Management$trapLabel),
											A2($author$project$Domain$WaterDict$get, c, world.bR))) + ('を置きました：' + A2($author$project$Main$sitingAt, c, model.a))
								});
						case 6:
							var c = cmd.b;
							return $elm$core$Maybe$Just(
								{
									g: 0,
									u: '罠を動かしました：' + A2($author$project$Main$sitingAt, c, model.a)
								});
						case 5:
							return $elm$core$Maybe$Just(
								{
									g: 0,
									u: (gained >= 0.5) ? ('罠を撤去し、中の ' + ($elm$core$String$fromInt(
										$elm$core$Basics$round(gained)) + ' 匹を回収しました')) : '罠を撤去しました'
								});
						default:
							break _v2$6;
					}
				}
				return model.v;
			}();
			return A2(
				$author$project$Main$receive,
				stories,
				_Utils_update(
					model,
					{J: popups, v: toast, a: world}));
		} else {
			var refusal = _v0.a;
			return _Utils_update(
				model,
				{
					v: $elm$core$Maybe$Just(
						{
							g: 0,
							u: $author$project$Domain$Management$refusalText(refusal)
						})
				});
		}
	});
var $elm$browser$Browser$Dom$getElement = _Browser_getElement;
var $author$project$Domain$Management$RemoveTrap = function (a) {
	return {$: 5, a: a};
};
var $author$project$Main$removeTrap = F2(
	function (c, model) {
		var full = A2(
			$elm$core$Maybe$withDefault,
			0,
			A2(
				$elm$core$Maybe$map,
				$author$project$Domain$Trap$count,
				A2($author$project$Domain$WaterDict$get, c, model.a.bR))) >= 0.5;
		return (full && (!model.af)) ? _Utils_update(
			model,
			{
				v: $elm$core$Maybe$Just(
					{g: 0, u: '⏸ 中身の入った罠は、一時停止中は撤去できません。▶で時間を進めてください'})
			}) : A3(
			$author$project$Main$command,
			$author$project$Domain$Management$RemoveTrap(c),
			$elm$core$Maybe$Nothing,
			model);
	});
var $elm$browser$Browser$Dom$setViewport = _Browser_setViewport;
var $author$project$View$PondView$cellSize = 30;
var $author$project$View$PondView$width = $author$project$Domain$Pond$cols * $author$project$View$PondView$cellSize;
var $author$project$View$PondView$cellAtPoint = F2(
	function (rect, _v0) {
		var px = _v0.a;
		var py = _v0.b;
		var scale = rect.cy / $author$project$View$PondView$width;
		var row = $elm$core$Basics$floor(((py - rect.aN) / scale) / $author$project$View$PondView$cellSize);
		var col = $elm$core$Basics$floor(((px - rect.aM) / scale) / $author$project$View$PondView$cellSize);
		return A2($author$project$Domain$Pond$cellAt, col, row);
	});
var $author$project$Main$touchedCell = F2(
	function (model, point) {
		return A2(
			$elm$core$Maybe$andThen,
			function (rect) {
				return A2($author$project$View$PondView$cellAtPoint, rect, point);
			},
			model.a0);
	});
var $author$project$Main$whileRunning = F2(
	function (act, model) {
		return (!model.af) ? _Utils_update(
			model,
			{
				v: $elm$core$Maybe$Just(
					{g: 0, u: '⏸ 一時停止中は捕獲できません。▶で時間を進めてください'})
			}) : act(model);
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
								{aG: 1})),
						A2(
							$elm$core$Task$perform,
							function (_v1) {
								return $author$project$Main$NoOp;
							},
							A2($elm$browser$Browser$Dom$setViewport, 0, 0)));
				case 11:
					return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
				case 1:
					var dt = msg.a;
					return _Utils_Tuple2(
						A2(
							$author$project$Main$advance,
							dt,
							A2($author$project$Main$age, dt, model)),
						$elm$core$Platform$Cmd$none);
				case 2:
					var speed = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{A: 0, af: speed}),
						$elm$core$Platform$Cmd$none);
				case 4:
					var cell = msg.a;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{ab: cell}),
						$elm$core$Platform$Cmd$none);
				case 3:
					var cell = msg.a;
					var _v2 = $author$project$Domain$Pond$water(cell);
					if (_v2.$ === 1) {
						return _Utils_Tuple2(
							_Utils_update(
								model,
								{
									v: $elm$core$Maybe$Just(
										{g: 0, u: '池の中を選んでください'})
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						var c = _v2.a;
						return A2($author$project$Domain$WaterDict$member, c, model.a.bR) ? _Utils_Tuple2(
							A2(
								$author$project$Main$whileRunning,
								A2(
									$author$project$Main$command,
									$author$project$Domain$Management$HaulTrap(c),
									$elm$core$Maybe$Just(c)),
								model),
							$elm$core$Platform$Cmd$none) : _Utils_Tuple2(
							A2(
								$author$project$Main$whileRunning,
								A2(
									$author$project$Main$command,
									$author$project$Domain$Management$Gather(c),
									$elm$core$Maybe$Just(c)),
								model),
							$elm$core$Platform$Cmd$none);
					}
				case 5:
					var cell = msg.a;
					var _v3 = $author$project$Domain$Pond$water(cell);
					if (!_v3.$) {
						var c = _v3.a;
						return A2($author$project$Domain$WaterDict$member, c, model.a.bR) ? _Utils_Tuple2(
							_Utils_update(
								model,
								{
									h: $elm$core$Maybe$Just(c),
									ab: $elm$core$Maybe$Just(cell)
								}),
							$elm$core$Platform$Cmd$none) : _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 6:
					var cell = msg.a;
					var _v4 = model.h;
					if (!_v4.$) {
						var from = _v4.a;
						if (_Utils_eq(
							$author$project$Domain$Pond$cellOf(from),
							cell)) {
							return _Utils_Tuple2(
								_Utils_update(
									model,
									{h: $elm$core$Maybe$Nothing}),
								$elm$core$Platform$Cmd$none);
						} else {
							var _v5 = $author$project$Domain$Pond$water(cell);
							if (!_v5.$) {
								var to = _v5.a;
								return _Utils_Tuple2(
									A3(
										$author$project$Main$command,
										A2($author$project$Domain$Management$MoveTrap, from, to),
										$elm$core$Maybe$Nothing,
										_Utils_update(
											model,
											{h: $elm$core$Maybe$Nothing})),
									$elm$core$Platform$Cmd$none);
							} else {
								return _Utils_Tuple2(
									A2(
										$author$project$Main$removeTrap,
										from,
										_Utils_update(
											model,
											{h: $elm$core$Maybe$Nothing})),
									$elm$core$Platform$Cmd$none);
							}
						}
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 7:
					var _v6 = model.h;
					if (!_v6.$) {
						var from = _v6.a;
						return _Utils_Tuple2(
							A2(
								$author$project$Main$removeTrap,
								from,
								_Utils_update(
									model,
									{h: $elm$core$Maybe$Nothing})),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 8:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{h: $elm$core$Maybe$Nothing}),
						$elm$core$Platform$Cmd$none);
				case 9:
					var cell = msg.a;
					var _v7 = A2(
						$author$project$Main$update,
						$author$project$Main$PressCell(cell),
						model);
					var m = _v7.a;
					return _Utils_Tuple2(
						_Utils_update(
							m,
							{
								ab: $elm$core$Maybe$Just(cell)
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
									a0: $elm$core$Maybe$Just(
										{cy: el.bE.cy, aM: el.bE.aM, aN: el.bE.aN})
								}),
							$elm$core$Platform$Cmd$none);
					} else {
						return _Utils_Tuple2(model, $elm$core$Platform$Cmd$none);
					}
				case 12:
					var px = msg.a;
					var py = msg.b;
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								ab: A2(
									$author$project$Main$touchedCell,
									model,
									_Utils_Tuple2(px, py))
							}),
						$elm$core$Platform$Cmd$none);
				case 13:
					var px = msg.a;
					var py = msg.b;
					var _v9 = _Utils_Tuple2(
						model.h,
						A2(
							$author$project$Main$touchedCell,
							model,
							_Utils_Tuple2(px, py)));
					if (!_v9.a.$) {
						if (!_v9.b.$) {
							var from = _v9.a.a;
							var cell = _v9.b.a;
							if (_Utils_eq(
								$author$project$Domain$Pond$cellOf(from),
								cell)) {
								var $temp$msg = $author$project$Main$ClickCell(cell),
									$temp$model = _Utils_update(
									model,
									{h: $elm$core$Maybe$Nothing});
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
							var from = _v9.a.a;
							var _v10 = _v9.b;
							if (_Utils_eq(model.a0, $elm$core$Maybe$Nothing)) {
								var $temp$msg = $author$project$Main$ClickCell(
									$author$project$Domain$Pond$cellOf(from)),
									$temp$model = _Utils_update(
									model,
									{h: $elm$core$Maybe$Nothing});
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
								{h: $elm$core$Maybe$Nothing}),
							$elm$core$Platform$Cmd$none);
					}
				case 14:
					if (msg.a.$ === 3) {
						var i = msg.a.a;
						return _Utils_Tuple2(
							A3(
								$author$project$Main$command,
								$author$project$Domain$Management$ChooseBoon(i),
								$elm$core$Maybe$Nothing,
								_Utils_update(
									model,
									{A: 0})),
							$elm$core$Platform$Cmd$none);
					} else {
						var cmd = msg.a;
						return _Utils_Tuple2(
							A3($author$project$Main$command, cmd, $elm$core$Maybe$Nothing, model),
							$elm$core$Platform$Cmd$none);
					}
				case 15:
					return _Utils_Tuple2(
						_Utils_update(
							model,
							{
								A: 0,
								w: A2($elm$core$List$drop, 1, model.w)
							}),
						$elm$core$Platform$Cmd$none);
				default:
					var _v11 = $author$project$Main$init(model.cq + 1);
					var fresh = _v11.a;
					return _Utils_Tuple2(
						A2(
							$author$project$Main$receive,
							_List_fromArray(
								[$author$project$Domain$Story$Welcome]),
							_Utils_update(
								fresh,
								{aG: 1})),
						$elm$core$Platform$Cmd$none);
			}
		}
	});
var $author$project$Main$CancelDrag = {$: 8};
var $author$project$Main$HoverCell = function (a) {
	return {$: 4, a: a};
};
var $author$project$Main$TouchEndAt = F2(
	function (a, b) {
		return {$: 13, a: a, b: b};
	});
var $author$project$Main$TouchMoveTo = F2(
	function (a, b) {
		return {$: 12, a: a, b: b};
	});
var $author$project$Main$TouchStartCell = function (a) {
	return {$: 9, a: a};
};
var $elm$html$Html$a = _VirtualDom_node('a');
var $elm$json$Json$Encode$string = _Json_wrap;
var $elm$html$Html$Attributes$stringProperty = F2(
	function (key, string) {
		return A2(
			_VirtualDom_property,
			key,
			$elm$json$Json$Encode$string(string));
	});
var $elm$html$Html$Attributes$class = $elm$html$Html$Attributes$stringProperty('className');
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
var $elm$html$Html$div = _VirtualDom_node('div');
var $elm$core$String$fromFloat = _String_fromNumber;
var $author$project$Main$int = function (x) {
	return $elm$core$String$fromInt(
		$elm$core$Basics$round(x));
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
var $elm$html$Html$span = _VirtualDom_node('span');
var $elm$svg$Svg$Attributes$class = _VirtualDom_attribute('class');
var $elm$svg$Svg$Attributes$fill = _VirtualDom_attribute('fill');
var $elm$svg$Svg$trustedNode = _VirtualDom_nodeNS('http://www.w3.org/2000/svg');
var $elm$svg$Svg$g = $elm$svg$Svg$trustedNode('g');
var $elm$svg$Svg$line = $elm$svg$Svg$trustedNode('line');
var $elm$core$List$map3 = _List_map3;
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
var $elm$virtual_dom$VirtualDom$text = _VirtualDom_text;
var $elm$svg$Svg$text = $elm$virtual_dom$VirtualDom$text;
var $elm$svg$Svg$title = $elm$svg$Svg$trustedNode('title');
var $elm$svg$Svg$Attributes$viewBox = _VirtualDom_attribute('viewBox');
var $elm$svg$Svg$Attributes$x1 = _VirtualDom_attribute('x1');
var $elm$svg$Svg$Attributes$x2 = _VirtualDom_attribute('x2');
var $elm$svg$Svg$Attributes$y1 = _VirtualDom_attribute('y1');
var $elm$svg$Svg$Attributes$y2 = _VirtualDom_attribute('y2');
var $author$project$View$Charts$stacked = F2(
	function (_v0, layers) {
		var w = _v0.cw;
		var h = _v0.b4;
		var label = _v0.bF;
		var tops = $elm$core$List$reverse(
			A3(
				$elm$core$List$foldl,
				F2(
					function (layer, acc) {
						if (acc.b) {
							var prev = acc.a;
							return A2(
								$elm$core$List$cons,
								A3($elm$core$List$map2, $elm$core$Basics$add, prev, layer.bT),
								acc);
						} else {
							return _List_fromArray(
								[layer.bT]);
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
									$elm$svg$Svg$Attributes$fill(layer.bd),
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
									$elm$svg$Svg$Attributes$stroke(layer.bd),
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
var $elm$html$Html$text = $elm$virtual_dom$VirtualDom$text;
var $author$project$Main$crayfishChart = F4(
	function (caption, height, history, w) {
		var snaps = A2(
			$elm$core$List$map,
			function ($) {
				return $.b;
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
					bd: $author$project$Main$classColor(cl),
					bT: A2(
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
							{b4: height, bF: 'ザリガニの内訳', cw: 240},
							A2(
								$elm$core$List$map,
								function (l) {
									return {bd: l.bd, bT: l.bT};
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
var $elm$html$Html$h3 = _VirtualDom_node('h3');
var $elm$svg$Svg$circle = $elm$svg$Svg$trustedNode('circle');
var $elm$svg$Svg$Attributes$cx = _VirtualDom_attribute('cx');
var $elm$svg$Svg$Attributes$cy = _VirtualDom_attribute('cy');
var $elm$svg$Svg$Attributes$height = _VirtualDom_attribute('height');
var $elm$svg$Svg$Attributes$r = _VirtualDom_attribute('r');
var $elm$svg$Svg$Attributes$strokeLinecap = _VirtualDom_attribute('stroke-linecap');
var $elm$svg$Svg$Attributes$width = _VirtualDom_attribute('width');
var $author$project$View$Charts$sparkline = F2(
	function (_v0, values) {
		var color = _v0.bd;
		var w = _v0.cw;
		var h = _v0.b4;
		var label = _v0.bF;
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
	var history = $elm$core$List$reverse(w.bn);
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
						{bd: color, b4: 30, bF: label, cw: 200},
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
					return A2($author$project$Domain$Natives$get, n, s.cT);
				},
				$author$project$Main$int(
					A2($author$project$Domain$Natives$get, n, w.cT)));
		});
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
						$elm$html$Html$text('📈 生きものの推移（週ごと）')
					])),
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
										$elm$html$Html$text('ザリガニ（積み上げ）')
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
										$author$project$Main$int(t.c6))
									]))
							])),
						A4($author$project$Main$crayfishChart, 'これまでの全期間', 60, w.bn, w)
					])),
				A4(
				series,
				'水草の被度',
				'#3f8f3a',
				function (s) {
					return s.cg * 100;
				},
				$author$project$Main$int(
					$author$project$Domain$World$plantCover(w) * 100) + '%'),
				A4(
				series,
				'透明度',
				'#4a90b8',
				function ($) {
					return $.c7;
				},
				$author$project$Main$int(
					$author$project$Domain$World$transparency(w)) + 'cm'),
				A2(_native, 0, '#2a6f97'),
				A2(_native, 1, '#2a6f97'),
				A2(_native, 2, '#2a6f97'),
				A2(_native, 3, '#2a6f97'),
				A2(_native, 4, '#2a6f97'),
				A2(_native, 5, '#2a6f97'),
				A2(_native, 6, '#2a6f97'),
				A4(
				series,
				'コイ',
				'#b26a1e',
				function (s) {
					return s.bB;
				},
				$elm$core$String$fromInt(w.bB))
			]));
};
var $author$project$Domain$Pond$cellArea = 6.25;
var $author$project$Main$crayfishPanel = function (w) {
	var today = $author$project$Domain$Calendar$daysElapsed(w.j);
	var weekAgo = $elm$core$List$head(
		A2(
			$elm$core$List$filter,
			function (s) {
				return _Utils_cmp(s.b0, today - 7) < 1;
			},
			w.bn));
	var t = $author$project$Domain$World$crayfishTotals(w);
	var trend = function () {
		if (!weekAgo.$) {
			var s = weekAgo.a;
			var diff = $elm$core$Basics$round(t.cA) - $elm$core$Basics$round(
				$author$project$Domain$Crayfish$adultsTotal(s.b));
			return (diff > 0) ? A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('trend up')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'先週から ▲' + $elm$core$String$fromInt(diff))
					])) : ((diff < 0) ? A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('trend down')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'先週から ▼' + $elm$core$String$fromInt(-diff))
					])) : A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('trend')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('先週から ±0')
					])));
		} else {
			return $elm$html$Html$text('');
		}
	}();
	var kpiWithNote = F3(
		function (label, value, note) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('kpi')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('kpi-label')
							]),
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
								$elm$html$Html$text(value)
							])),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('kpi-note')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(note)
							]))
					]));
		});
	var kpi = F2(
		function (label, value) {
			return A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('kpi')
					]),
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('kpi-label')
							]),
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
								$elm$html$Html$text(value)
							]))
					]));
		});
	var cpue = A2(
		$elm$core$Maybe$map,
		function (v) {
			return $elm$core$String$fromFloat(
				$elm$core$Basics$round(v * 10) / 10) + '匹';
		},
		w.av);
	var c = w.bc;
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
					_Utils_Tuple2('手', c.al),
					_Utils_Tuple2('網', c.an),
					_Utils_Tuple2('釣り', c.aj),
					_Utils_Tuple2('罠', c.bR),
					_Utils_Tuple2('掘り', c.ai),
					_Utils_Tuple2('池干し', c.am)
				])));
	var area = $author$project$Domain$Pond$waterTileCount * $author$project$Domain$Pond$cellArea;
	var density = $elm$core$String$fromFloat(
		$elm$core$Basics$round((t.cA / area) * 100) / 100) + '匹/m²';
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel crayfish')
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
								$elm$html$Html$text('🦞 ザリガニの状況')
							])),
						trend
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('summary')
					]),
				_List_fromArray(
					[
						A3(
						kpiWithNote,
						'成体',
						$author$project$Main$int(t.cA),
						density),
						A2(
						kpi,
						'稚ザリ',
						$author$project$Main$int(t.aV)),
						A2(
						kpi,
						'当初比',
						$elm$core$String$fromInt(
							$elm$core$Basics$round(
								(100 * t.cA) / A2($elm$core$Basics$max, 1, w.cO))) + '%')
					])),
				A4(
				$author$project$Main$crayfishChart,
				'最近半年の推移',
				36,
				A2($elm$core$List$take, 26, w.bn),
				w),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('panel-foot')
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
								$elm$html$Html$text('駆除の実績')
							])),
						A2(
						$elm$html$Html$span,
						_List_Nil,
						_List_fromArray(
							[
								$elm$html$Html$text('累計 '),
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
											$author$project$Domain$World$totalCaught(w)) + '匹')
									]))
							])),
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
							])),
						function () {
						if (!cpue.$) {
							var v = cpue.a;
							return A2(
								$elm$html$Html$span,
								_List_Nil,
								_List_fromArray(
									[
										$elm$html$Html$text('罠1個1日 '),
										A2(
										$elm$html$Html$span,
										_List_fromArray(
											[
												$elm$html$Html$Attributes$class('num')
											]),
										_List_fromArray(
											[
												$elm$html$Html$text(v)
											]))
									]));
						} else {
							return $elm$html$Html$text('');
						}
					}()
					]))
			]));
};
var $author$project$Main$CloseDialog = {$: 15};
var $author$project$Main$Restart = {$: 16};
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
			return '地域の子どもたちとザリガニ釣り。岸辺の大きな個体がよく釣れ、参加者が仲間に加わることも。水温が低い時期は釣れない。';
		case 1:
			if (!method.a) {
				var _v4 = method.a;
				return '餌で誘い込むかご罠。大きな個体ばかり入り、中に大きな個体がいると小さな個体は怖がって入らない。捕れたザリガニは罠の中にたまるので、罠をクリックして引き上げよう。餌は日がたつと効かなくなり、罠がいっぱいになるとそれ以上入らない。協力者が池のまわりを巡回して、罠を順番に引き上げてくれる。罠が多くて回りきれないときは、自分でも引き上げよう。2〜3日に1回は引き上げるのが目安。';
			} else {
				var _v5 = method.a;
				return '置いてあるかご罠を改造して作る（レベルアップのカードで、その場で改造する）。罠を2つつなぎ、餌の入った明るい部屋と、網で覆った暗い部屋にする。餌は穴を開けた容器から少しずつ出るので約1週間もつ。餌を食べたザリガニは暗い部屋へ移って戻れないので、入口の部屋はいつも空いている。周りから広く呼び寄せ、週1回の引き上げで大量に捕れる。成体がよく入り、成体が減ると小さな個体も入るようになる。モデル：NPO法人シナイモツゴ郷の会が開発した連続捕獲装置（自動給餌器を使わない小型の型。特許取得。実物の使用には都道府県の特別採捕許可が必要）。';
			}
		default:
			return '秋〜冬の農閑期に池の水を抜いて干す、ため池の管理作業。もともとは底にたまった泥を出して、貯められる水の量を保つために行い、ふだんより多くの人手が要る。浅場のザリガニは干上がり、残った水たまりで一網打尽にできる。ただし巣穴に潜った個体は生き残る。コイも回収される。';
	}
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
var $author$project$Domain$Story$yearInsights = function (r) {
	var rounds = function () {
		var _v1 = r.b9;
		if (!_v1.$) {
			var days = _v1.a;
			return (days > 3) ? $elm$core$Maybe$Just(
				'協力者の巡回が罠を1周するのに約' + ($elm$core$String$fromFloat(
					$elm$core$Basics$round(days * 10) / 10) + '日かかっています。観察会で協力者を招くか、餌を改良しましょう。')) : $elm$core$Maybe$Nothing;
		} else {
			return $elm$core$Maybe$Nothing;
		}
	}();
	var plants = (_Utils_cmp(r.n.cg, r.t.cg + 10) > -1) ? $elm$core$Maybe$Just('水草が戻り始めています。水草はトンボのヤゴやメダカのすみかになります。') : $elm$core$Maybe$Nothing;
	var pct = F2(
		function (a, b) {
			return (b <= 0) ? 0 : $elm$core$Basics$round((100 * a) / b);
		});
	var compensation = ((_Utils_cmp(r.n.cA, r.t.cA) < 0) && ((_Utils_cmp(r.n.aV, ((r.t.aV * 3) / 2) | 0) > 0) && (r.n.aV > 200))) ? $elm$core$Maybe$Just('成体は減りましたが、稚ザリは増えています。大きな個体が減ると、共食いや餌の取り合いが減って、稚ザリが生き残りやすくなるためです。たも網で稚ザリも捕りましょう。') : $elm$core$Maybe$Nothing;
	var catchTrend = function () {
		var _v0 = r.bZ;
		if (!_v0.$) {
			var last = _v0.a;
			return ((_Utils_cmp(r.bc, last) < 0) && (_Utils_cmp(r.n.cA, r.t.cA) < 0)) ? $elm$core$Maybe$Just(
				'捕獲数は前の年（' + ($elm$core$String$fromInt(last) + '匹）より少なくなりました。池のザリガニが減ってきた証拠です。')) : ((_Utils_cmp(r.bc, last) > 0) ? $elm$core$Maybe$Just(
				'捕獲数は前の年（' + ($elm$core$String$fromInt(last) + '匹）より増えました。')) : $elm$core$Maybe$Nothing);
		} else {
			return $elm$core$Maybe$Nothing;
		}
	}();
	var adults = (_Utils_cmp(r.n.cA, r.t.cA) > 0) ? $elm$core$Maybe$Just(
		'成体は1年で約' + ($elm$core$String$fromInt(r.t.cA) + ('匹から約' + ($elm$core$String$fromInt(r.n.cA) + '匹に増えました。繁殖に駆除が追いついていません。メスが卵を産む夏の終わりまでに、成体を減らしておきましょう。')))) : ((_Utils_cmp(r.n.cA * 2, r.t.cA) < 1) ? $elm$core$Maybe$Just(
		'成体は1年で約' + ($elm$core$String$fromInt(r.t.cA) + ('匹から約' + ($elm$core$String$fromInt(r.n.cA) + ('匹へ、半分以下に減りました（年のはじめの' + ($elm$core$String$fromInt(
			A2(pct, r.n.cA, r.t.cA)) + '%）。')))))) : $elm$core$Maybe$Just(
		'成体は1年で約' + ($elm$core$String$fromInt(r.t.cA) + ('匹から約' + ($elm$core$String$fromInt(r.n.cA) + ('匹になりました（年のはじめの' + ($elm$core$String$fromInt(
			A2(pct, r.n.cA, r.t.cA)) + '%）。')))))));
	return A2(
		$elm$core$List$filterMap,
		$elm$core$Basics$identity,
		_List_fromArray(
			[adults, compensation, catchTrend, rounds, plants]));
};
var $author$project$Domain$Story$body = function (story) {
	switch (story.$) {
		case 0:
			return 'このため池では、特定外来生物アメリカザリガニが増えすぎて、水草が食べ尽くされ、メダカやゲンゴロウなどの在来の生きものが姿を消しつつあります。\n\n最初は「手づかみ」しかできません。浅瀬をクリックしてザリガニを捕まえましょう。捕まえたザリガニの数が経験値になります。\n\nレベルが上がるたびに時間が止まり、3枚のカードから1枚を選べます。たも網への持ちかえやシャベル、道具のレベルアップ、かご罠、協力者、罠の改良、ザリガニ釣り大会など、何が出るかは毎回ちがいます。どれを選ぶかで、池の行く末が変わります。\n\n目標は、ザリガニを根絶するか、低密度に抑えて水草と在来生物を回復させることです。';
		case 1:
			var method = story.a;
			return $author$project$Domain$Management$methodDescription(method);
		case 2:
			return '水温が10℃を下回ると、アメリカザリガニは活動が鈍り、岸の巣穴や泥の中でじっと冬を越します。この季節は罠にも入らず、釣りでも釣れません。\n\n逆に言えば、ザリガニが動かない冬は池干し（かいぼり）のチャンス。ただし巣穴に潜った個体は残ってしまいます。';
		case 3:
			return '水温が上がるとザリガニは巣穴から出て、活発にエサを探し始めます。夜間、水際の浅い場所で特によく活動します。\n\n罠は浅場や岸辺、特に堤の近くに置くと効果的です。';
		case 4:
			return '夏の終わりから秋はアメリカザリガニの主な繁殖期です。交尾を終えたメスは巣穴にこもり、100〜400個ほどの卵をお腹に抱えて守ります。\n\n卵を抱えたメスは巣穴にこもりがちで、罠にはなかなか入りません。産卵が始まる夏までにどれだけ成体を減らせたかが、来年の数を左右します。';
		case 5:
			return '孵化した稚ザリは、しばらく母親のお腹につかまって過ごした後、独り立ちします。1匹のメスが抱える卵は200〜500個。ひと腹で300匹ほどの稚ザリが一度に出てきます。\n\nこれが「繁殖能力が高い」と言われる理由です。';
		case 6:
			var b = story.a;
			return ((b.cb > 1) ? ('見つけきれなかったメス' + ($elm$core$String$fromInt(b.cb) + '匹が')) : '見つけきれなかったメスが') + ('巣穴の中で卵を抱えていて、稚ザリ約' + ($elm$core$String$fromInt(b.aV) + '匹がいっせいに出てきました。\n\n残りがわずか数匹でも、オスとメスが出会って交尾・産卵すれば、ひと腹で数百匹に戻ってしまいます。低密度になってからも捕獲を続けることが大切です。稚ザリは罠に入りにくいので、たも網で巣穴のまわりの浅場を探しましょう。'));
		case 7:
			return '大きなザリガニは、小さな稚ザリを食べてしまいます（共食い）。そのため、罠や釣りで大きな個体ばかりを捕ると、共食いが減って稚ザリが生き残りやすくなる「補償作用」が起こることがあります。\n\n稚ザリも捕れる「たも網」や、細目のトラップを組み合わせることが大切です。';
		case 8:
			return 'ザリガニの成体が最初の1割以下になりました。\n\n数が少なくなると、メスが交尾相手に出会えない「アリー効果」が働き、繁殖が追いつかなくなります。ここで手を緩めず駆除を続けることが根絶への近道です。\n\nただし、餌で誘う罠に入るのは、おもに大きな個体です。英国の川でザリガニ（シグナルザリガニ）を調べた研究では、ふつうの罠に入る大きさの個体は全体の2.3%しかおらず、繁殖できるのに罠にはほとんど入らない大きさの個体もいました。罠で数を減らすことはできても、罠だけで根絶するのはむずかしいのです。このゲームでも、成熟したばかりの小さな成体は罠にほとんど入らず、罠で大きな成体を減らすほど、残るのは小さな成体になります（グラフの「小さな成体」）。ここからは、たも網で浅場を探したり、シャベルで巣穴を掘ったり、池干しをしたりと、ほかの方法も組み合わせましょう。水草や在来生物の回復にも注目しましょう。';
		case 9:
			return '池の水を抜き始めました。水位が下がると、浅場が干上がり、ザリガニや魚は残った水たまりに集まります。\n\nザリガニの一部は乾燥を避けて巣穴に逃げ込みます。水がなくても湿った巣穴の中で生き延びられるのが、アメリカザリガニの手強いところです。';
		case 10:
			var r = story.a;
			return '地域のみんなで一斉に捕獲し、ザリガニを' + ($elm$core$String$fromInt(r.bc) + ('匹捕まえました。' + (((r.cs > 0) ? ('水を抜く間に、干上がった浅場に取り残されて死んだザリガニ（多くは稚ザリ）も約' + ($elm$core$String$fromInt(r.cs) + '匹いました（経験値に入ります）。')) : '') + (((r.bB > 0) ? ('コイ' + ($elm$core$String$fromInt(r.bB) + '匹も回収しました。')) : '') + (((r.bR > 0) ? ('\n\n池を干したので、置いてあった罠' + ($elm$core$String$fromInt(r.bR) + ('個はすべて引き上げて撤去し、中のザリガニ' + ($elm$core$String$fromInt(r.c8) + '匹を回収しました。水を入れ直したら、罠を置き直しましょう。')))) : '') + ('\n\nしかし、まだおよそ' + ($elm$core$String$fromInt(r.cK) + '匹が巣穴や泥の中に潜んでいます。池干しの間に、干上がった池底や水たまりを網で探しましょう。在来の魚は一時的に保護して、注水後に池へ戻します。')))))));
		case 11:
			return '池底を干して日光に当てると、泥の中で眠っていた水草のタネ（埋土種子）が目を覚まします。かいぼりには水草を復活させる効果もあるのです。';
		case 13:
			return 'アメリカザリガニは、2023年6月1日から「条件付特定外来生物」になりました。捕まえること、家で飼うこと、知り合いに無料でゆずることは、これまでどおり許可なしでできます。しかし、野外に放すこと、売ったり買ったりすること、たくさんの人に配ることは、法律で禁止されています。\n\n釣ったその場で放す「キャッチアンドリリース」は規制の対象ではありませんが、駆除のための釣り大会では持ち帰ります。持ち帰ったザリガニは、最後まで責任をもって飼うか、駆除の取り組みに渡しましょう。別の池や川に放すと、そこでも水草や生きものが食べ尽くされてしまいます。';
		case 12:
			return 'コイはザリガニの稚ザリを食べるので、ザリガニを減らす効果があります。しかしコイ自身も「国内外来種」で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせます。\n\n本当にコイに頼ってよいか、在来生物の変化を見ながら考えてみましょう。';
		case 15:
			return 'ザリガニの多い池は、水が茶色く濁りがちです。ザリガニが底の泥をかき回して巻き上げ、泥を押さえていた水草も食べたり切ったりしてしまうからです。\n\n濁ると水底に光が届かず、水草はますます育ちにくくなります。「水草がない → 濁る → 水草が育たない」という悪循環です。ザリガニを減らしても、水草が戻り始めるまでは、なかなか澄みません。\n\n画面上部の「透明度」と、池の水の色の変化に注目しましょう。';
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
			return why + (' 協力者が' + ($elm$core$String$fromInt(n) + '人増え、罠の巡回の人手が増えました。'));
		case 21:
			return '池の中のアメリカザリガニがいなくなりました！\n\n実際の駆除では、捕獲がゼロの状態が何年も続くことを確認して初めて「根絶」と判断します。また、近くの水路や池からの再侵入を防ぐことも大切です。';
		case 22:
			return '水草が茂り、メダカやヤゴ、水生昆虫が戻ってきました。ザリガニを完全にゼロにできなくても、低密度に抑え続けることで生態系は回復できるのです。\n\nこのまま遊び続けて、根絶を目指すこともできます。';
		default:
			var r = story.a;
			return A2(
				$elm$core$String$join,
				'\n\n',
				$author$project$Domain$Story$yearInsights(r));
	}
};
var $elm$html$Html$br = _VirtualDom_node('br');
var $elm$html$Html$button = _VirtualDom_node('button');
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
				return _Utils_cmp(g.bg, g.bx) > -1;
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
var $author$project$Domain$Story$icon = function (story) {
	switch (story.$) {
		case 0:
			return '🏞️';
		case 1:
			return '🔓';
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
			return '📅';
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
var $author$project$Domain$Story$title = function (story) {
	switch (story.$) {
		case 0:
			return 'ため池にアメリカザリガニが大繁殖！';
		case 1:
			var method = story.a;
			return 'レベルアップのカードに加わりました：' + $author$project$Domain$Management$methodLabel(method);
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
			return 'ため池の生態系が回復しました！';
		default:
			var r = story.a;
			return $elm$core$String$fromInt(r.cz) + '年目のふりかえり';
	}
};
var $elm$html$Html$table = _VirtualDom_node('table');
var $elm$html$Html$tbody = _VirtualDom_node('tbody');
var $elm$html$Html$td = _VirtualDom_node('td');
var $elm$html$Html$th = _VirtualDom_node('th');
var $elm$html$Html$thead = _VirtualDom_node('thead');
var $elm$html$Html$tr = _VirtualDom_node('tr');
var $author$project$Main$yearTable = function (r) {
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
										f(r.t)),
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
										f(r.n)),
									unit))
							]))
					]));
		});
	var caughtLine = 'この1年の捕獲：' + ($elm$core$String$fromInt(r.bc) + ('匹' + (($elm$core$List$isEmpty(r.cE) ? '' : ('（' + (A2(
		$elm$core$String$join,
		'・',
		A2(
			$elm$core$List$map,
			function (_v0) {
				var name = _v0.a;
				var n = _v0.b;
				return name + (' ' + $elm$core$String$fromInt(n));
			},
			r.cE)) + '）'))) + function () {
		var _v1 = r.bZ;
		if (!_v1.$) {
			var last = _v1.a;
			return '　前の年 ' + ($elm$core$String$fromInt(last) + '匹');
		} else {
			return '';
		}
	}())));
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('year-review')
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
												$elm$html$Html$text('年のはじめ')
											])),
										A2($elm$html$Html$th, _List_Nil, _List_Nil),
										A2(
										$elm$html$Html$th,
										_List_Nil,
										_List_fromArray(
											[
												$elm$html$Html$text('年の終わり')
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
								'成体',
								'匹',
								function ($) {
									return $.cA;
								}),
								A3(
								row,
								'稚ザリ',
								'匹',
								function ($) {
									return $.aV;
								}),
								A3(
								row,
								'水草',
								'%',
								function ($) {
									return $.cg;
								}),
								A3(
								row,
								'透明度',
								'cm',
								function ($) {
									return $.c7;
								}),
								A3(
								row,
								'協力者',
								'人',
								function ($) {
									return $.by;
								}),
								A3(
								row,
								'罠',
								'個',
								function ($) {
									return $.bR;
								})
							]))
					])),
				A2(
				$elm$html$Html$p,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('year-caught')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(caughtLine)
					]))
			]));
};
var $author$project$Main$dialogView = function (model) {
	var _v0 = model.w;
	if (_v0.b) {
		var story = _v0.a;
		var restart = function () {
			switch (story.$) {
				case 23:
					var r = story.a;
					return r.cz === 5;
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
				$elm$core$String$split,
				'\n\n',
				$author$project$Domain$Story$body(story)));
		var _final = function () {
			if (story.$ === 23) {
				var r = story.a;
				return (r.cz === 5) ? _List_fromArray(
					[
						$author$project$Main$finalEvaluation(model.a)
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
							$elm$html$Html$Attributes$class('dialog')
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
											$author$project$Main$yearTable(r)
										]);
								} else {
									return _List_Nil;
								}
							}(),
							_Utils_ap(
								paragraphs,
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
										]))))))
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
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
var $author$project$Main$pct = function (ratio) {
	return $elm$core$String$fromFloat(
		100 * A3($elm$core$Basics$clamp, 0, 1, ratio)) + '%';
};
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
							_Utils_cmp(g.bg, g.bx) > -1)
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
										(_Utils_cmp(g.bg, g.bx) > -1) ? '✅ ' : '⬜ ',
										g.bF))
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
									$author$project$Main$int(g.bg) + (' / ' + ($author$project$Main$int(g.bx) + g.bS)))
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
									$author$project$Main$pct(g.bg / g.bx))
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
						$elm$html$Html$text('すべて達成、またはザリガニ根絶でクリア')
					]))
			]));
};
var $author$project$Main$Fast = 3;
var $author$project$Main$Normal = 2;
var $author$project$Main$SetSpeed = function (a) {
	return {$: 2, a: a};
};
var $author$project$Main$clarityText = function (cm) {
	return (cm < 30) ? '泥色' : ((cm < 60) ? '濁っている' : ((cm < 100) ? 'やや澄んでいる' : '底まで見える'));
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
var $author$project$Domain$Calendar$Autumn = 2;
var $author$project$Domain$Calendar$Spring = 0;
var $author$project$Domain$Calendar$Summer = 1;
var $author$project$Domain$Calendar$Winter = 3;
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
var $elm$html$Html$Attributes$title = $elm$html$Html$Attributes$stringProperty('title');
var $author$project$Main$header = function (model) {
	var w = model.a;
	var temperature = $author$project$Domain$World$waterTemperature(w);
	var speedButton = F2(
		function (speed, label) {
			return A2(
				$elm$html$Html$button,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$classList(
						_List_fromArray(
							[
								_Utils_Tuple2('speed', true),
								_Utils_Tuple2(
								'active',
								_Utils_eq(model.af, speed))
							])),
						$elm$html$Html$Events$onClick(
						$author$project$Main$SetSpeed(speed))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(label)
					]));
		});
	var phase = $author$project$Domain$World$currentPhase(w);
	var act = $author$project$Domain$Crayfish$activity(temperature);
	var activityText = (act > 0.8) ? '活発' : ((act > 0.3) ? 'やや鈍い' : 'ほぼ休眠');
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('header')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('brand')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('🏞️'),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('brand-name')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(' ため池よみがえり大作戦')
							]))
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
						'📅 ' + ($author$project$Domain$Calendar$format(w.j) + ('（' + ($author$project$Domain$Calendar$seasonLabel(
							$author$project$Domain$Calendar$season(w.j)) + '）'))))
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
							$elm$core$Basics$round(temperature)) + ('℃ ・ ザリガニ: ' + activityText)))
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
						'💧 ' + $author$project$Domain$Water$label(w.bU))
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
						'🔍 透明度 ' + ($elm$core$String$fromInt(
							$elm$core$Basics$round(
								$author$project$Domain$World$transparency(w))) + ('cm（' + ($author$project$Main$clarityText(
							$author$project$Domain$World$transparency(w)) + '）'))))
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
						$elm$html$Html$Attributes$class('speeds')
					]),
				_List_fromArray(
					[
						A2(speedButton, 0, '⏸'),
						A2(speedButton, 1, '▶'),
						A2(speedButton, 2, '▶▶'),
						A2(speedButton, 3, '▶▶▶')
					]))
			]));
};
var $elm$html$Html$Attributes$href = function (url) {
	return A2(
		$elm$html$Html$Attributes$stringProperty,
		'href',
		_VirtualDom_noJavaScriptUri(url));
};
var $elm$html$Html$Attributes$id = $elm$html$Html$Attributes$stringProperty('id');
var $author$project$Main$logEntries = function (entries) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('log-entries')
			]),
		A2(
			$elm$core$List$map,
			function (e) {
				return A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('log-entry')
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
									$elm$html$Html$text(e.j)
								])),
							$elm$html$Html$text(
							$author$project$Domain$Story$icon(e.bP) + (' ' + $author$project$Domain$Story$title(e.bP)))
						]));
			},
			entries));
};
var $author$project$Main$latestLog = function (model) {
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('panel latest')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$h3,
				_List_Nil,
				_List_fromArray(
					[
						$elm$html$Html$text('📜 さいきんのできごと')
					])),
				$author$project$Main$logEntries(
				A2($elm$core$List$take, 3, model.aC))
			]));
};
var $author$project$Main$Issue = function (a) {
	return {$: 14, a: a};
};
var $author$project$Domain$Management$upgradeDescription = function (u) {
	if (!u) {
		return 'においの強い魚のあらを使い、傷みにくい容器に入れる。かご罠の餌が古くなりにくくなり（1日ごとの効きの落ち方 0.7倍 → 1段ごとに0.75・0.8・0.85倍）、連続捕獲装置の餌も1段ごとに2日長くもつ。巡回が1周に何日もかかるときに効く。';
	} else {
		return 'かごを大きく、入口を2つにする。罠に入りきる数と、1日に入る数の上限が1段ごとに3分の1ずつ増える。ザリガニが多い時期に、罠がいっぱいになりにくくなる。';
	}
};
var $author$project$Domain$Management$boonDescription = function (boon) {
	switch (boon.$) {
		case 0:
			switch (boon.a.$) {
				case 0:
					if (!boon.a.a) {
						var _v1 = boon.a.a;
						return '手づかみの代わりに、たも網で探るようになる（レベルはそのまま）。' + ($author$project$Domain$Management$methodDescription(
							$author$project$Domain$Management$Catch(1)) + '手づかみより届く深さ・捕れやすさ・1回に捕れる数がすべて上回る（手づかみは大きい個体ほどつかみやすいが、たも網は大きさによらない）。');
					} else {
						var _v2 = boon.a.a;
						return 'シャベルを持っていき、池をクリックしたマスに巣穴の個体がいれば、いっしょに掘る（準備ができているときだけ）。' + $author$project$Domain$Management$methodDescription(
							$author$project$Domain$Management$Catch(2));
					}
				case 1:
					var _v3 = boon.a;
					return '慣れて手際がよくなり、手づかみ・たも網で1回に捕れる数の上限が増える（1レベルごとに5割増し、Lv.' + ($elm$core$String$fromInt($author$project$Domain$Management$toolMaxLevel) + 'で3倍）。');
				default:
					var _v4 = boon.a;
					return '掘るのがうまくなり、1回に掘り出せる数の上限が増える（1レベルごとに5割増し、Lv.' + ($elm$core$String$fromInt($author$project$Domain$Management$toolMaxLevel) + 'で3倍）。');
			}
		case 1:
			switch (boon.a.$) {
				case 0:
					var _v5 = boon.a;
					return 'かご罠が' + ($elm$core$String$fromInt($author$project$Domain$Management$trapsPerBoon) + ('個増え、協力者が岸辺の空いている所に置いてくれる（' + ($elm$core$String$fromInt($author$project$Domain$Management$maxTraps) + '個まで）。罠はドラッグで好きな所へ動かせる。罠が多すぎて巡回が1周3日を超えると、餌が切れたり罠がいっぱいになったりするので、協力者も増やそう。')));
				case 1:
					var _v6 = boon.a;
					return '置いてあるかご罠のうち、まわりにザリガニがいちばん多い1個を、その場で連続捕獲装置に改造する（あとからドラッグで動かせる）。' + $author$project$Domain$Management$methodDescription(
						$author$project$Domain$Management$SetTrap(1));
				default:
					var u = boon.a.a;
					return $author$project$Domain$Management$upgradeDescription(u);
			}
		case 2:
			return '池の生きもの観察会を開いて、協力者を1人招く。協力者が増えると、巡回で1日に引き上げられる罠が1.2個増え、釣り大会や巣穴掘りの準備も速くなる。';
		case 3:
			if (!boon.a) {
				var _v7 = boon.a;
				return '今すぐ開く。ザリガニが多いうちだけ出る（低密度になると出ない）。' + $author$project$Domain$Management$methodDescription($author$project$Domain$Management$Derby);
			} else {
				var _v8 = boon.a;
				return 'コイを3匹放す。コイは稚ザリを食べるのでザリガニは減るが、コイ自身も国内外来種で、水生昆虫やタニシなどの貝を食べ、水草を掘り返して水を濁らせる。手軽だが、在来生物の回復にはかえって遠回りになる。';
			}
		default:
			return '差し入れのおにぎりで一服。何も変わらない。';
	}
};
var $author$project$Domain$Management$boonKind = function (boon) {
	switch (boon.$) {
		case 0:
			return '道具';
		case 1:
			return '罠';
		case 2:
			return '仲間';
		case 3:
			return '出来事';
		default:
			return '休み';
	}
};
var $author$project$Domain$Management$boonLabel = function (boon) {
	switch (boon.$) {
		case 0:
			switch (boon.a.$) {
				case 0:
					if (!boon.a.a) {
						var _v1 = boon.a.a;
						return 'たも網に持ちかえる';
					} else {
						var _v2 = boon.a.a;
						return 'シャベル（巣穴も掘る）';
					}
				case 1:
					var _v3 = boon.a;
					return '探る道具のレベルアップ';
				default:
					var _v4 = boon.a;
					return 'シャベルのレベルアップ';
			}
		case 1:
			switch (boon.a.$) {
				case 0:
					var _v5 = boon.a;
					return 'かご罠 ＋' + ($elm$core$String$fromInt($author$project$Domain$Management$trapsPerBoon) + '個');
				case 1:
					var _v6 = boon.a;
					return 'かご罠を連続捕獲装置に改造';
				default:
					var u = boon.a.a;
					return $author$project$Domain$Management$upgradeLabel(u);
			}
		case 2:
			return '観察会（協力者 ＋1人）';
		case 3:
			if (!boon.a) {
				var _v7 = boon.a;
				return 'ザリガニ釣り大会を開く';
			} else {
				var _v8 = boon.a;
				return 'コイを放流（3匹）';
			}
		default:
			return 'ひと休み';
	}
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
var $author$project$Main$levelUpView = function (model) {
	var _v0 = _Utils_Tuple2(model.a.aE, model.w);
	if ((!_v0.a.$) && (!_v0.b.b)) {
		var cards = _v0.a.a;
		var w = model.a;
		var levelBadge = F2(
			function (now, maxLevel) {
				return A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('card-level')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							_Utils_ap(
								A2($elm$core$String$repeat, now + 1, '★'),
								A2($elm$core$String$repeat, (maxLevel - now) - 1, '☆')))
						]));
			});
		var kindClass = function (boon) {
			switch (boon.$) {
				case 0:
					return 'kind-tool';
				case 1:
					return 'kind-trap';
				case 2:
					return 'kind-crew';
				case 3:
					return 'kind-event';
				default:
					return 'kind-rest';
			}
		};
		var describe = function (boon) {
			if ((boon.$ === 1) && (!boon.a.$)) {
				var _v13 = boon.a;
				return (!(w.k.B + w.k.aT)) ? $author$project$Domain$Management$methodDescription(
					$author$project$Domain$Management$SetTrap(0)) : $author$project$Domain$Management$boonDescription(boon);
			} else {
				return $author$project$Domain$Management$boonDescription(boon);
			}
		};
		var cardName = function (boon) {
			if ((!boon.$) && (boon.a.$ === 1)) {
				var _v11 = boon.a;
				return $author$project$Domain$Management$handLabel(w.x.b5) + 'のレベルアップ';
			} else {
				return $author$project$Domain$Management$boonLabel(boon);
			}
		};
		var cardIcon = function (boon) {
			if ((!boon.$) && (boon.a.$ === 1)) {
				var _v9 = boon.a;
				return $author$project$Domain$Management$handIcon(w.x.b5);
			} else {
				return $author$project$Domain$Management$boonIcon(boon);
			}
		};
		var badge = function (boon) {
			var traps = w.k.B + w.k.aT;
			var note = function (t) {
				return A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('card-level')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(t)
						]));
			};
			var isNew = A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('card-new')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('NEW')
					]));
			switch (boon.$) {
				case 0:
					switch (boon.a.$) {
						case 0:
							return isNew;
						case 1:
							var _v2 = boon.a;
							return A2(levelBadge, w.x.bG, $author$project$Domain$Management$toolMaxLevel);
						default:
							var _v3 = boon.a;
							return A2(
								levelBadge,
								A2($elm$core$Maybe$withDefault, 1, w.x.bN),
								$author$project$Domain$Management$toolMaxLevel);
					}
				case 1:
					switch (boon.a.$) {
						case 0:
							var _v4 = boon.a;
							return (!traps) ? isNew : note(
								'持っている ' + ($elm$core$String$fromInt(traps) + '個'));
						case 1:
							var _v5 = boon.a;
							return (!w.k.aT) ? isNew : $elm$html$Html$text('');
						default:
							var u = boon.a.a;
							return A2(
								levelBadge,
								A2($author$project$Domain$Management$upgradeLevel, u, w.az),
								$author$project$Domain$Management$upgradeMax);
					}
				case 2:
					return note(
						$elm$core$String$fromInt(w.m.by) + ('人 → ' + ($elm$core$String$fromInt(w.m.by + 1) + '人')));
				case 3:
					if (!boon.a) {
						var _v6 = boon.a;
						return note('すぐ開く');
					} else {
						var _v7 = boon.a;
						return note(
							'池のコイ ' + ($elm$core$String$fromInt(w.bB) + '匹'));
					}
				default:
					return $elm$html$Html$text('');
			}
		};
		var card = F2(
			function (i, boon) {
				return A2(
					$elm$html$Html$button,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('boon-card'),
							$elm$html$Html$Attributes$class(
							kindClass(boon)),
							$elm$html$Html$Events$onClick(
							$author$project$Main$Issue(
								$author$project$Domain$Management$ChooseBoon(i)))
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-kind')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									$author$project$Domain$Management$boonKind(boon))
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-head')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('card-icon')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											cardIcon(boon))
										])),
									A2(
									$elm$html$Html$span,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('card-name')
										]),
									_List_fromArray(
										[
											$elm$html$Html$text(
											cardName(boon))
										])),
									badge(boon)
								])),
							A2(
							$elm$html$Html$p,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('card-desc')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text(
									describe(boon))
								]))
						]));
			});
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
							$elm$html$Html$Attributes$class('dialog level-up')
						]),
					_List_fromArray(
						[
							A2(
							$elm$html$Html$h2,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text(
									'⭐ レベル ' + ($elm$core$String$fromInt(w.aS + 1) + '！'))
								])),
							A2(
							$elm$html$Html$p,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('level-lead')
								]),
							_List_fromArray(
								[
									$elm$html$Html$text('1枚選んでください（選ぶまで時間は止まります）')
								])),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('boon-cards')
								]),
							A2($elm$core$List$indexedMap, card, cards))
						]))
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$logView = function (model) {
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
						$elm$html$Html$text('📜 できごと（すべて）')
					])),
				$author$project$Main$logEntries(model.aC)
			]));
};
var $author$project$Domain$Management$DecideKaibori = function (a) {
	return {$: 8, a: a};
};
var $author$project$Main$planView = function (model) {
	var _v0 = _Utils_Tuple3(model.a.ap, model.a.aE, model.w);
	if (((!_v0.a.$) && (_v0.b.$ === 1)) && (!_v0.c.b)) {
		var _v1 = _v0.a.a;
		var _v2 = _v0.b;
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
									$elm$html$Html$text('ただし巣穴に潜った個体は残ります。干し上がった日に、置いてある罠はすべて引き上げられます。池干しは1シーズンに1回だけで、見送ると次の秋まで待つことになります。')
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
												$author$project$Domain$Management$DecideKaibori(true)))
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
												$author$project$Domain$Management$DecideKaibori(false)))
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
							$elm$html$Html$text('地域の仲間と力を合わせてザリガニを減らし、ため池の生きものを取り戻しましょう。はじめは手づかみだけ。捕まえたザリガニの数が経験値になり、レベルが上がるたびに3枚のカードから1枚を選べます。網や罠などの道具、協力者、釣り大会や池干しなど、何が出るかは毎回ちがいます。')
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
									$elm$html$Html$text('🖱️ 池をクリックして捕獲・罠の設置')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('⭐ レベルアップごとに、3枚のカードから1枚を選ぶ')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('⏳ 道具は使うと準備中に。協力者が増えると準備が速くなる')
								])),
							A2(
							$elm$html$Html$div,
							_List_Nil,
							_List_fromArray(
								[
									$elm$html$Html$text('📈 右のパネルで生きものの増減を確認')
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
	var _v0 = model.v;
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
					$elm$html$Html$text(t.u)
				]));
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Domain$Management$PlaceSpare = {$: 2};
var $author$project$Main$levelView = function (w) {
	var rate = $author$project$Domain$World$xpRate(w);
	var lv = $author$project$Domain$World$level(w);
	var to = $author$project$Domain$Management$levelAt(lv + 1);
	var from = $author$project$Domain$Management$levelAt(lv);
	var caught = w.a7;
	var ratio = (caught - from) / (to - from);
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('unlock level'),
				$elm$html$Html$Attributes$title('捕まえたザリガニが経験値になります。残りの成体が少ないほど、1匹の経験値が大きくなります（最大10倍）。レベルが上がると、3枚のカードから1枚を選べます')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$span,
				_List_Nil,
				_List_fromArray(
					[
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('lv')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'⭐ Lv.' + $elm$core$String$fromInt(lv))
							])),
						$elm$html$Html$text(
						' 次まで ' + $elm$core$String$fromInt(
							A2(
								$elm$core$Basics$max,
								0,
								to - $elm$core$Basics$floor(caught)))),
						(rate >= 1.05) ? A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$class('xp-rate')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								' 1匹 ×' + $elm$core$String$fromFloat(
									$elm$core$Basics$round(rate * 10) / 10))
							])) : $elm$html$Html$text('')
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
								$author$project$Main$pct(ratio))
							]),
						_List_Nil)
					]))
			]));
};
var $author$project$Main$roundsView = function (w) {
	if (A2(
		$author$project$Domain$Management$unlocked,
		$author$project$Domain$World$totalCaught(w),
		$author$project$Domain$Management$SetTrap(0))) {
		var perDay = $elm$core$String$fromFloat(
			$elm$core$Basics$round(
				$author$project$Domain$Management$roundsPerDay(w.m) * 10) / 10);
		var _v0 = $author$project$Domain$World$loopDays(w);
		if (!_v0.$) {
			var days = _v0.a;
			var slow = days > 3;
			return A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$classList(
						_List_fromArray(
							[
								_Utils_Tuple2('rounds', true),
								_Utils_Tuple2('slow', slow)
							])),
						$elm$html$Html$Attributes$title(
						'協力者が池のまわりを時計回りに巡回し、1日に' + (perDay + ('個の罠を引き上げます。' + (slow ? '罠が多くて回りきれません。1周が3日を超えると、餌が切れたり罠がいっぱいになったりします。協力者を増やすか、罠をクリックして自分でも引き上げましょう' : '1周が3日以内なら、罠はよく働きます'))))
					]),
				_List_fromArray(
					[
						$elm$html$Html$text(
						'🚶 巡回 1周' + ($elm$core$String$fromFloat(
							$elm$core$Basics$round(days * 10) / 10) + ('日' + (slow ? ' ⚠' : ''))))
					]));
		} else {
			return A2(
				$elm$html$Html$span,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('rounds'),
						$elm$html$Html$Attributes$title('協力者が池のまわりを巡回して、置いた罠を順番に引き上げます')
					]),
				_List_fromArray(
					[
						$elm$html$Html$text('🚶 巡回 1日' + (perDay + '個'))
					]));
		}
	} else {
		return $elm$html$Html$text('');
	}
};
var $author$project$Main$toolbar = function (model) {
	var w = model.a;
	var g = w.x;
	var crew = w.m;
	var isEmpty = function (method) {
		var _v2 = $author$project$Domain$Management$usage(method);
		if (_v2.$ === 1) {
			var charged = _v2.a;
			return !A2($author$project$Domain$Management$chargeOf, charged, crew).X;
		} else {
			return false;
		}
	};
	var usageView = F2(
		function (method, extra) {
			var _v1 = $author$project$Domain$Management$usage(method);
			if (_v1.$ === 1) {
				var charged = _v1.a;
				var maxStock = $author$project$Domain$Management$chargeSpec(charged).aD;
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
										A2($elm$core$String$repeat, c.X, '●'),
										A2($elm$core$String$repeat, maxStock - c.X, '○')))
								])),
							(_Utils_cmp(c.X, maxStock) < 0) ? A2(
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
											$author$project$Main$pct(c.aF))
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
		$author$project$Domain$Management$handIcon(g.b5),
		$author$project$Domain$Management$handLabel(g.b5) + (' Lv.' + $elm$core$String$fromInt(g.bG)),
		$author$project$Domain$Management$Catch(
			$author$project$Domain$Management$handTool(g.b5)),
		'クリックで探る');
	var spadeChip = function () {
		var _v0 = g.bN;
		if (!_v0.$) {
			var lv = _v0.a;
			return A4(
				chip,
				'⛏️',
				'シャベル Lv.' + $elm$core$String$fromInt(lv),
				$author$project$Domain$Management$Catch(2),
				'');
		} else {
			return $elm$html$Html$text('');
		}
	}();
	var trapChip = function () {
		var spare = $author$project$Domain$World$spareTraps(w);
		var placed = $author$project$Domain$WaterDict$size(w.bR);
		var owned = w.k.B + w.k.aT;
		return (!owned) ? $elm$html$Html$text('') : ((spare > 0) ? A2(
			$elm$html$Html$button,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('tool action'),
					$elm$html$Html$Events$onClick(
					$author$project$Main$Issue($author$project$Domain$Management$PlaceSpare)),
					$elm$html$Html$Attributes$title('手元に残っている罠を、空いている良い場所に1個置きます。置いた罠はドラッグで動かせます')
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
							$elm$html$Html$text('🪤')
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tool-name')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text(
							'手元 ' + ($elm$core$String$fromInt(spare) + '個'))
						])),
					A2(
					$elm$html$Html$span,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('tool-cost')
						]),
					_List_fromArray(
						[
							$elm$html$Html$text('押して置く')
						]))
				])) : A4(
			chip,
			'🪤',
			'罠 ' + ($elm$core$String$fromInt(placed) + '個'),
			$author$project$Domain$Management$SetTrap(0),
			(w.k.aT > 0) ? ('うち連続 ' + $elm$core$String$fromInt(w.k.aT)) : 'ドラッグで動かす'));
	}();
	var caught = $author$project$Domain$World$totalCaught(w);
	return A2(
		$elm$html$Html$div,
		_List_fromArray(
			[
				$elm$html$Html$Attributes$class('toolbar')
			]),
		_List_fromArray(
			[
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('crew')
					]),
				_List_fromArray(
					[
						$author$project$Main$levelView(w),
						A2(
						$elm$html$Html$span,
						_List_fromArray(
							[
								$elm$html$Html$Attributes$title('協力者が多いほど、罠の巡回で1日に引き上げられる罠が増え、釣り大会や巣穴掘りの準備も速くなります')
							]),
						_List_fromArray(
							[
								$elm$html$Html$text(
								'👥 協力者 ' + ($elm$core$String$fromInt(crew.by) + '人'))
							])),
						$author$project$Main$roundsView(w)
					])),
				A2(
				$elm$html$Html$div,
				_List_fromArray(
					[
						$elm$html$Html$Attributes$class('tools')
					]),
				_List_fromArray(
					[handChip, spadeChip, trapChip]))
			]));
};
var $author$project$Domain$Pond$allTiles = $elm$core$Array$toList($author$project$Domain$Pond$tiles);
var $author$project$View$PondView$cellX = function (t) {
	return t.aM * $author$project$View$PondView$cellSize;
};
var $author$project$View$PondView$cellY = function (t) {
	return t.aN * $author$project$View$PondView$cellSize;
};
var $author$project$View$PondView$hash = function (n) {
	var x = $elm$core$Basics$sin((n * 12.9898) + 78.233) * 43758.5453;
	return x - $elm$core$Basics$floor(x);
};
var $author$project$View$PondView$dotCount = F3(
	function (seed, count, unit) {
		var x = count / unit;
		var whole = $elm$core$Basics$floor(x);
		return (_Utils_cmp(
			$author$project$View$PondView$hash(seed),
			x - whole) < 0) ? (whole + 1) : whole;
	});
var $author$project$View$PondView$f = $elm$core$String$fromFloat;
var $author$project$View$PondView$patchOf = F2(
	function (world, t) {
		return A2(
			$elm$core$Maybe$map,
			function (c) {
				return A2($author$project$Domain$World$patchAt, c, world);
			},
			t.bU);
	});
var $author$project$View$PondView$burrows = F3(
	function (world, unit, t) {
		var _v0 = A2($author$project$View$PondView$patchOf, world, t);
		if (!_v0.$) {
			var p = _v0.a;
			var n = A3(
				$author$project$View$PondView$dotCount,
				t.cq * 7,
				$author$project$Domain$Crayfish$burrowed(p.b) + $author$project$Domain$Crayfish$brooding(p.b),
				unit);
			return A2(
				$elm$core$List$map,
				function (k) {
					return A2(
						$elm$svg$Svg$circle,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$cx(
								$author$project$View$PondView$f(
									($author$project$View$PondView$cellX(t) + 4) + (22 * $author$project$View$PondView$hash((t.cq * 3) + (k * 19))))),
								$elm$svg$Svg$Attributes$cy(
								$author$project$View$PondView$f(
									($author$project$View$PondView$cellY(t) + 4) + (22 * $author$project$View$PondView$hash((t.cq * 5) + (k * 23))))),
								$elm$svg$Svg$Attributes$r('2.4'),
								$elm$svg$Svg$Attributes$fill('#2e1f12'),
								$elm$svg$Svg$Attributes$stroke('#b33'),
								$elm$svg$Svg$Attributes$strokeWidth('0.8')
							]),
						_List_Nil);
				},
				A2($elm$core$List$range, 1, n));
		} else {
			return _List_Nil;
		}
	});
var $elm$svg$Svg$ellipse = $elm$svg$Svg$trustedNode('ellipse');
var $elm$svg$Svg$Attributes$rx = _VirtualDom_attribute('rx');
var $elm$svg$Svg$Attributes$ry = _VirtualDom_attribute('ry');
var $elm$svg$Svg$Attributes$transform = _VirtualDom_attribute('transform');
var $author$project$View$PondView$crayfishDots = F6(
	function (world, dd, day, adultUnit, juvenileUnit, t) {
		var _v0 = A2($author$project$View$PondView$patchOf, world, t);
		if (!_v0.$) {
			var p = _v0.a;
			var c = p.b;
			var juveniles = A3(
				$author$project$View$PondView$dotCount,
				(t.cq * 211) + day,
				$author$project$Domain$Crayfish$juveniles(c),
				juvenileUnit);
			var adults = A3(
				$author$project$View$PondView$dotCount,
				(t.cq * 101) + day,
				$author$project$Domain$Crayfish$active(c),
				adultUnit);
			var act = $author$project$Domain$Crayfish$activity(
				$author$project$Domain$World$waterTemperature(world));
			var jitterDay = (act > 0.3) ? day : 0;
			var place = F2(
				function (salt, k) {
					return _Utils_Tuple2(
						($author$project$View$PondView$cellX(t) + 3) + (24 * $author$project$View$PondView$hash((((t.cq * 997) + (k * 13)) + (jitterDay * 7)) + salt)),
						($author$project$View$PondView$cellY(t) + 3) + (24 * $author$project$View$PondView$hash((((t.cq * 991) + (k * 17)) + (jitterDay * 5)) + salt)));
				});
			var adultDot = function (k) {
				var angle = 360 * $author$project$View$PondView$hash((t.cq + (k * 3)) + jitterDay);
				var _v2 = A2(place, 0, k);
				var x = _v2.a;
				var y = _v2.b;
				return A2(
					$elm$svg$Svg$g,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$transform(
							'translate(' + ($author$project$View$PondView$f(x) + (',' + ($author$project$View$PondView$f(y) + (') rotate(' + ($author$project$View$PondView$f(angle) + ')'))))))
						]),
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$ellipse,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$cx('0'),
									$elm$svg$Svg$Attributes$cy('0'),
									$elm$svg$Svg$Attributes$rx('3.4'),
									$elm$svg$Svg$Attributes$ry('2'),
									$elm$svg$Svg$Attributes$fill('#c62828'),
									$elm$svg$Svg$Attributes$stroke('#6d1010'),
									$elm$svg$Svg$Attributes$strokeWidth('0.5')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$circle,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$cx('3.6'),
									$elm$svg$Svg$Attributes$cy('-1.4'),
									$elm$svg$Svg$Attributes$r('1.1'),
									$elm$svg$Svg$Attributes$fill('#c62828')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$circle,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$cx('3.6'),
									$elm$svg$Svg$Attributes$cy('1.4'),
									$elm$svg$Svg$Attributes$r('1.1'),
									$elm$svg$Svg$Attributes$fill('#c62828')
								]),
							_List_Nil)
						]));
			};
			var juvenileDot = function (k) {
				var _v1 = A2(place, 5, k);
				var x = _v1.a;
				var y = _v1.b;
				return A2(
					$elm$svg$Svg$circle,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx(
							$author$project$View$PondView$f(x)),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(y)),
							$elm$svg$Svg$Attributes$r('1.2'),
							$elm$svg$Svg$Attributes$fill('#ef6c5a')
						]),
					_List_Nil);
			};
			return _Utils_ap(
				A2(
					$elm$core$List$map,
					juvenileDot,
					A2($elm$core$List$range, 1, juveniles)),
				A2(
					$elm$core$List$map,
					adultDot,
					A2($elm$core$List$range, 1, adults)));
		} else {
			return _List_Nil;
		}
	});
var $author$project$View$PondView$centerOf = function (c) {
	var t = $author$project$Domain$Pond$waterTile(c);
	return _Utils_Tuple2(
		$author$project$View$PondView$cellX(t) + ($author$project$View$PondView$cellSize / 2),
		$author$project$View$PondView$cellY(t) + ($author$project$View$PondView$cellSize / 2));
};
var $elm$svg$Svg$Attributes$fontSize = _VirtualDom_attribute('font-size');
var $elm$svg$Svg$Attributes$textAnchor = _VirtualDom_attribute('text-anchor');
var $elm$svg$Svg$text_ = $elm$svg$Svg$trustedNode('text');
var $elm$svg$Svg$Attributes$x = _VirtualDom_attribute('x');
var $elm$svg$Svg$Attributes$y = _VirtualDom_attribute('y');
var $author$project$View$PondView$walk = F2(
	function (progress, path) {
		var points = A2(
			$elm$core$List$map,
			function (_v5) {
				var c = _v5.a;
				var got = _v5.b;
				return _Utils_Tuple2(
					$author$project$View$PondView$centerOf(c),
					got);
			},
			path);
		var len = $elm$core$List$length(points);
		var legs = A2($elm$core$Basics$max, 1, len - 1);
		var t = A3($elm$core$Basics$clamp, 0, len - 1, progress * legs);
		var i0 = $elm$core$Basics$floor(t);
		var gains = A2(
			$elm$core$List$filterMap,
			$elm$core$Basics$identity,
			A2(
				$elm$core$List$indexedMap,
				F2(
					function (i, _v3) {
						var _v4 = _v3.a;
						var x = _v4.a;
						var y = _v4.b;
						var got = _v3.b;
						var since = (progress * legs) - i;
						return ((i > 0) && ((got >= 0.5) && ((since >= 0) && (since < 1.5)))) ? $elm$core$Maybe$Just(
							A2(
								$elm$svg$Svg$text_,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x(
										$author$project$View$PondView$f(x)),
										$elm$svg$Svg$Attributes$y(
										$author$project$View$PondView$f((y - 18) - (since * 8))),
										$elm$svg$Svg$Attributes$textAnchor('middle'),
										$elm$svg$Svg$Attributes$class('popup crew-gain'),
										$elm$svg$Svg$Attributes$opacity(
										$author$project$View$PondView$f(
											A3($elm$core$Basics$clamp, 0, 1, 1.5 - since)))
									]),
								_List_fromArray(
									[
										$elm$svg$Svg$text(
										'+' + $elm$core$String$fromInt(
											$elm$core$Basics$round(got)))
									]))) : $elm$core$Maybe$Nothing;
					}),
				points));
		var frac = t - i0;
		var at = function (i) {
			return A2(
				$elm$core$Maybe$withDefault,
				_Utils_Tuple2(0, 0),
				A2(
					$elm$core$Maybe$map,
					$elm$core$Tuple$first,
					$elm$core$List$head(
						A2($elm$core$List$drop, i, points))));
		};
		var _v0 = at(
			A2($elm$core$Basics$min, len - 1, i0 + 1));
		var x1 = _v0.a;
		var y1 = _v0.b;
		var _v1 = at(i0);
		var x0 = _v1.a;
		var y0 = _v1.b;
		var _v2 = _Utils_Tuple2((x0 + ((x1 - x0) * frac)) + 12, (y0 + ((y1 - y0) * frac)) - 12);
		var fx = _v2.a;
		var fy = _v2.b;
		var figure = A2(
			$elm$svg$Svg$g,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$class('crew-walker')
				]),
			_List_fromArray(
				[
					A2(
					$elm$svg$Svg$circle,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx(
							$author$project$View$PondView$f(fx)),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(fy)),
							$elm$svg$Svg$Attributes$r('12'),
							$elm$svg$Svg$Attributes$fill('#fffbe8'),
							$elm$svg$Svg$Attributes$opacity('0.85'),
							$elm$svg$Svg$Attributes$stroke('#2e6b3a'),
							$elm$svg$Svg$Attributes$strokeWidth('1.5')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x(
							$author$project$View$PondView$f(fx)),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(fy + 6)),
							$elm$svg$Svg$Attributes$fontSize('17'),
							$elm$svg$Svg$Attributes$textAnchor('middle')
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('🚶')
						]))
				]));
		return (!len) ? _List_Nil : _Utils_ap(
			gains,
			_List_fromArray(
				[figure]));
	});
var $author$project$View$PondView$crewRounds = F2(
	function (progress, world) {
		var _v0 = _Utils_Tuple2(world.W.ay, world.W.aA);
		if (!_v0.b.b) {
			return A2(
				$elm$core$Maybe$withDefault,
				_List_Nil,
				A2(
					$elm$core$Maybe$map,
					function (c) {
						return A2(
							$author$project$View$PondView$walk,
							0,
							_List_fromArray(
								[
									_Utils_Tuple2(c, 0)
								]));
					},
					world.W.ay));
		} else {
			if (!_v0.a.$) {
				var c = _v0.a.a;
				var hauled = _v0.b;
				return A2(
					$author$project$View$PondView$walk,
					progress,
					A2(
						$elm$core$List$cons,
						_Utils_Tuple2(c, 0),
						hauled));
			} else {
				var _v1 = _v0.a;
				var hauled = _v0.b;
				var _v2 = hauled.a;
				var first = _v2.a;
				return A2(
					$author$project$View$PondView$walk,
					progress,
					A2(
						$elm$core$List$cons,
						_Utils_Tuple2(first, 0),
						hauled));
			}
		}
	});
var $elm$svg$Svg$rect = $elm$svg$Svg$trustedNode('rect');
var $author$project$View$PondView$decoration = F2(
	function (season, t) {
		var _v0 = t.bQ;
		switch (_v0) {
			case 0:
				if ((_Utils_cmp(t.aN, $author$project$Domain$Pond$rows - 2) < 0) && ($author$project$View$PondView$hash(t.cq * 3) < 0.5)) {
					var cy = ($author$project$View$PondView$cellY(t) + 6) + (18 * $author$project$View$PondView$hash(t.cq * 11));
					var cx = ($author$project$View$PondView$cellX(t) + 6) + (18 * $author$project$View$PondView$hash(t.cq * 7));
					var color = function () {
						switch (season) {
							case 2:
								return ($author$project$View$PondView$hash(t.cq) < 0.5) ? '#d9822b' : '#c9a227';
							case 3:
								return '#6d7f5e';
							default:
								return '#3f7d3a';
						}
					}();
					return _List_fromArray(
						[
							A2(
							$elm$svg$Svg$circle,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$cx(
									$author$project$View$PondView$f(cx)),
									$elm$svg$Svg$Attributes$cy(
									$author$project$View$PondView$f(cy)),
									$elm$svg$Svg$Attributes$r(
									$author$project$View$PondView$f(
										7 + (5 * $author$project$View$PondView$hash(t.cq)))),
									$elm$svg$Svg$Attributes$fill(color),
									$elm$svg$Svg$Attributes$opacity('0.9')
								]),
							_List_Nil)
						]);
				} else {
					return _List_Nil;
				}
			case 1:
				return _Utils_ap(
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$line,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$x1(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellX(t) + 4)),
									$elm$svg$Svg$Attributes$y1(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellY(t) + 22)),
									$elm$svg$Svg$Attributes$x2(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellX(t) + 8)),
									$elm$svg$Svg$Attributes$y2(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellY(t) + 16)),
									$elm$svg$Svg$Attributes$stroke('#7d9a4a'),
									$elm$svg$Svg$Attributes$strokeWidth('1.5')
								]),
							_List_Nil)
						]),
					(t.aM === 12) ? _List_fromArray(
						[
							A2(
							$elm$svg$Svg$rect,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$x(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellX(t) + 9)),
									$elm$svg$Svg$Attributes$y(
									$author$project$View$PondView$f(
										$author$project$View$PondView$cellY(t) - 6)),
									$elm$svg$Svg$Attributes$width('12'),
									$elm$svg$Svg$Attributes$height('20'),
									$elm$svg$Svg$Attributes$fill('#8d8d8d'),
									$elm$svg$Svg$Attributes$stroke('#555'),
									$elm$svg$Svg$Attributes$rx('2')
								]),
							_List_Nil)
						]) : _List_Nil);
			default:
				return _List_Nil;
		}
	});
var $elm$svg$Svg$defs = $elm$svg$Svg$trustedNode('defs');
var $author$project$View$PondView$dimIf = function (b) {
	return b ? 0.35 : 1;
};
var $elm$svg$Svg$Attributes$d = _VirtualDom_attribute('d');
var $elm$svg$Svg$Attributes$fillOpacity = _VirtualDom_attribute('fill-opacity');
var $elm$svg$Svg$Attributes$fontWeight = _VirtualDom_attribute('font-weight');
var $author$project$Domain$Trap$isFull = function (trap) {
	return $author$project$Domain$Trap$room(trap) < 0.05;
};
var $elm$svg$Svg$path = $elm$svg$Svg$trustedNode('path');
var $elm$svg$Svg$Attributes$pointerEvents = _VirtualDom_attribute('pointer-events');
var $author$project$View$PondView$trap = F3(
	function (opacity, waiting, _v0) {
		var c = _v0.a;
		var tr = _v0.b;
		return function (t) {
			var n = $elm$core$Basics$round(
				$author$project$Domain$Trap$count(tr) + waiting);
			var kind = $author$project$Domain$Trap$kind(tr);
			var full = $author$project$Domain$Trap$isFull(tr);
			var edge = function (normal) {
				return full ? '#e53935' : normal;
			};
			var color = function () {
				if (!kind) {
					return '#f2c14e';
				} else {
					return '#e9eef2';
				}
			}();
			var body = function () {
				if (kind === 1) {
					return A2(
						$elm$svg$Svg$g,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$transform(
								'translate(' + ($author$project$View$PondView$f(
									$author$project$View$PondView$cellX(t) + 4) + (',' + ($author$project$View$PondView$f(
									$author$project$View$PondView$cellY(t) + 11) + ')'))))
							]),
						_List_fromArray(
							[
								A2(
								$elm$svg$Svg$rect,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x('0'),
										$elm$svg$Svg$Attributes$y('0'),
										$elm$svg$Svg$Attributes$width('11'),
										$elm$svg$Svg$Attributes$height('11'),
										$elm$svg$Svg$Attributes$rx('2'),
										$elm$svg$Svg$Attributes$fill(color),
										$elm$svg$Svg$Attributes$stroke(
										edge('#455a64')),
										$elm$svg$Svg$Attributes$strokeWidth('1.2')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$rect,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x('11'),
										$elm$svg$Svg$Attributes$y('0'),
										$elm$svg$Svg$Attributes$width('11'),
										$elm$svg$Svg$Attributes$height('11'),
										$elm$svg$Svg$Attributes$rx('2'),
										$elm$svg$Svg$Attributes$fill('#37474f'),
										$elm$svg$Svg$Attributes$stroke(
										edge('#263238')),
										$elm$svg$Svg$Attributes$strokeWidth('1.2')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$path,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$d('M9 3 L13 5.5 L9 8'),
										$elm$svg$Svg$Attributes$fill('none'),
										$elm$svg$Svg$Attributes$stroke('#90a4ae'),
										$elm$svg$Svg$Attributes$strokeWidth('1')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$line,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x1('5.5'),
										$elm$svg$Svg$Attributes$y1('0'),
										$elm$svg$Svg$Attributes$x2('5.5'),
										$elm$svg$Svg$Attributes$y2('-6'),
										$elm$svg$Svg$Attributes$stroke('#fff'),
										$elm$svg$Svg$Attributes$strokeWidth('1')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$circle,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$cx('5.5'),
										$elm$svg$Svg$Attributes$cy('-7'),
										$elm$svg$Svg$Attributes$r('2'),
										$elm$svg$Svg$Attributes$fill('#ff7043'),
										$elm$svg$Svg$Attributes$fillOpacity(
										$author$project$View$PondView$f(
											0.2 + (0.8 * $author$project$Domain$Trap$bait(tr)))),
										$elm$svg$Svg$Attributes$stroke('#ff7043'),
										$elm$svg$Svg$Attributes$strokeWidth('0.6')
									]),
								_List_Nil)
							]));
				} else {
					return A2(
						$elm$svg$Svg$g,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$transform(
								'translate(' + ($author$project$View$PondView$f(
									$author$project$View$PondView$cellX(t) + 8) + (',' + ($author$project$View$PondView$f(
									$author$project$View$PondView$cellY(t) + 9) + ')'))))
							]),
						_List_fromArray(
							[
								A2(
								$elm$svg$Svg$rect,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x('0'),
										$elm$svg$Svg$Attributes$y('0'),
										$elm$svg$Svg$Attributes$width('14'),
										$elm$svg$Svg$Attributes$height('11'),
										$elm$svg$Svg$Attributes$rx('3'),
										$elm$svg$Svg$Attributes$fill(color),
										$elm$svg$Svg$Attributes$stroke(
										edge('#5a4300')),
										$elm$svg$Svg$Attributes$strokeWidth('1.2')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$line,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x1('4.5'),
										$elm$svg$Svg$Attributes$y1('0'),
										$elm$svg$Svg$Attributes$x2('4.5'),
										$elm$svg$Svg$Attributes$y2('11'),
										$elm$svg$Svg$Attributes$stroke('#5a4300'),
										$elm$svg$Svg$Attributes$strokeWidth('0.8')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$line,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x1('9.5'),
										$elm$svg$Svg$Attributes$y1('0'),
										$elm$svg$Svg$Attributes$x2('9.5'),
										$elm$svg$Svg$Attributes$y2('11'),
										$elm$svg$Svg$Attributes$stroke('#5a4300'),
										$elm$svg$Svg$Attributes$strokeWidth('0.8')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$line,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$x1('7'),
										$elm$svg$Svg$Attributes$y1('0'),
										$elm$svg$Svg$Attributes$x2('7'),
										$elm$svg$Svg$Attributes$y2('-6'),
										$elm$svg$Svg$Attributes$stroke('#fff'),
										$elm$svg$Svg$Attributes$strokeWidth('1')
									]),
								_List_Nil),
								A2(
								$elm$svg$Svg$circle,
								_List_fromArray(
									[
										$elm$svg$Svg$Attributes$cx('7'),
										$elm$svg$Svg$Attributes$cy('-7'),
										$elm$svg$Svg$Attributes$r('2'),
										$elm$svg$Svg$Attributes$fill('#ff7043'),
										$elm$svg$Svg$Attributes$fillOpacity(
										$author$project$View$PondView$f(
											0.2 + (0.8 * $author$project$Domain$Trap$bait(tr)))),
										$elm$svg$Svg$Attributes$stroke('#ff7043'),
										$elm$svg$Svg$Attributes$strokeWidth('0.6')
									]),
								_List_Nil)
							]));
				}
			}();
			var badgeWidth = 8 + (5 * $elm$core$String$length(
				$elm$core$String$fromInt(n)));
			var badge = (n >= 1) ? _List_fromArray(
				[
					A2(
					$elm$svg$Svg$g,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$transform(
							'translate(' + ($author$project$View$PondView$f(
								$author$project$View$PondView$cellX(t) + 24) + (',' + ($author$project$View$PondView$f(
								$author$project$View$PondView$cellY(t) + 6) + ')'))))
						]),
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$rect,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$x(
									$author$project$View$PondView$f((-badgeWidth) / 2)),
									$elm$svg$Svg$Attributes$y('-6'),
									$elm$svg$Svg$Attributes$width(
									$author$project$View$PondView$f(badgeWidth)),
									$elm$svg$Svg$Attributes$height('11'),
									$elm$svg$Svg$Attributes$rx('5'),
									$elm$svg$Svg$Attributes$fill(
									full ? '#e53935' : '#fff'),
									$elm$svg$Svg$Attributes$stroke('#5a4300'),
									$elm$svg$Svg$Attributes$strokeWidth('0.8')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$text_,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$x('0'),
									$elm$svg$Svg$Attributes$y('2.5'),
									$elm$svg$Svg$Attributes$textAnchor('middle'),
									$elm$svg$Svg$Attributes$fontSize('8'),
									$elm$svg$Svg$Attributes$fontWeight('bold'),
									$elm$svg$Svg$Attributes$fill(
									full ? '#fff' : '#b33')
								]),
							_List_fromArray(
								[
									$elm$svg$Svg$text(
									$elm$core$String$fromInt(n))
								]))
						]))
				]) : _List_Nil;
			return A2(
				$elm$svg$Svg$g,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$opacity(
						$author$project$View$PondView$f(opacity)),
						$elm$svg$Svg$Attributes$pointerEvents('none')
					]),
				A2($elm$core$List$cons, body, badge));
		}(
			$author$project$Domain$Pond$waterTile(c));
	});
var $author$project$View$PondView$dragGhost = F3(
	function (config, world, dd) {
		var _v0 = _Utils_Tuple2(
			A2($elm$core$Maybe$andThen, $author$project$Domain$Pond$water, config.h),
			config.ab);
		if ((!_v0.a.$) && (!_v0.b.$)) {
			var from = _v0.a.a;
			var over = _v0.b.a;
			if (_Utils_eq(
				$author$project$Domain$Pond$cellOf(from),
				over)) {
				return _List_Nil;
			} else {
				var target = $author$project$Domain$Pond$water(over);
				var t = $author$project$Domain$Pond$tileAt(over);
				var removeLabel = _Utils_eq(target, $elm$core$Maybe$Nothing) ? _List_fromArray(
					[
						A2(
						$elm$svg$Svg$text_,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$x(
								$author$project$View$PondView$f(
									$author$project$View$PondView$cellX(t) + ($author$project$View$PondView$cellSize / 2))),
								$elm$svg$Svg$Attributes$y(
								$author$project$View$PondView$f(
									$author$project$View$PondView$cellY(t) + 19)),
								$elm$svg$Svg$Attributes$textAnchor('middle'),
								$elm$svg$Svg$Attributes$class('drop-remove-label')
							]),
						_List_fromArray(
							[
								$elm$svg$Svg$text('撤去')
							]))
					]) : _List_Nil;
				var ok = function () {
					if (!target.$) {
						var wc = target.a;
						return (!A2($author$project$Domain$WaterDict$member, wc, world.bR)) && (!_Utils_eq(
							A2(
								$author$project$Domain$Pond$footing,
								dd,
								$author$project$Domain$Pond$waterTile(wc)),
							$author$project$Domain$Pond$Exposed));
					} else {
						return false;
					}
				}();
				var ghost = function () {
					var _v1 = _Utils_Tuple2(
						target,
						A2($author$project$Domain$WaterDict$get, from, world.bR));
					if ((!_v1.a.$) && (!_v1.b.$)) {
						var wc = _v1.a.a;
						var tr = _v1.b.a;
						return ok ? _List_fromArray(
							[
								A3(
								$author$project$View$PondView$trap,
								0.6,
								A3($author$project$View$PondView$uncollected, config.cG, world, wc),
								_Utils_Tuple2(wc, tr))
							]) : _List_Nil;
					} else {
						return _List_Nil;
					}
				}();
				var frame = A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x(
							$author$project$View$PondView$f(
								$author$project$View$PondView$cellX(t) + 1)),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(
								$author$project$View$PondView$cellY(t) + 1)),
							$elm$svg$Svg$Attributes$width(
							$author$project$View$PondView$f($author$project$View$PondView$cellSize - 2)),
							$elm$svg$Svg$Attributes$height(
							$author$project$View$PondView$f($author$project$View$PondView$cellSize - 2)),
							$elm$svg$Svg$Attributes$class(
							_Utils_eq(target, $elm$core$Maybe$Nothing) ? 'drop-remove' : (ok ? 'drop-ok' : 'drop-ng'))
						]),
					_List_Nil);
				return A2(
					$elm$core$List$cons,
					frame,
					_Utils_ap(ghost, removeLabel));
			}
		} else {
			return _List_Nil;
		}
	});
var $author$project$View$PondView$groundTile = F2(
	function (season, t) {
		var fill = function () {
			var _v0 = t.bQ;
			switch (_v0) {
				case 0:
					if (_Utils_eq(t.aN, $author$project$Domain$Pond$rows - 1)) {
						return '#b9a98a';
					} else {
						switch (season) {
							case 2:
								return '#b5b56a';
							case 3:
								return '#a9b08a';
							default:
								return '#8fbf6a';
						}
					}
				case 1:
					return '#c7b47a';
				default:
					return '#7a5a3a';
			}
		}();
		return A2(
			$elm$svg$Svg$rect,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$x(
					$author$project$View$PondView$f(
						$author$project$View$PondView$cellX(t))),
					$elm$svg$Svg$Attributes$y(
					$author$project$View$PondView$f(
						$author$project$View$PondView$cellY(t))),
					$elm$svg$Svg$Attributes$width(
					$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
					$elm$svg$Svg$Attributes$height(
					$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
					$elm$svg$Svg$Attributes$fill(fill)
				]),
			_List_Nil);
	});
var $author$project$View$PondView$height = $author$project$Domain$Pond$rows * $author$project$View$PondView$cellSize;
var $author$project$Domain$Pond$isWater = function (t) {
	return t.bQ === 2;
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
var $author$project$View$PondView$hitArea = F3(
	function (config, world, t) {
		var hasTrap = function () {
			var _v0 = t.bU;
			if (!_v0.$) {
				var wc = _v0.a;
				return A2($author$project$Domain$WaterDict$member, wc, world.bR);
			} else {
				return false;
			}
		}();
		return A2(
			$elm$svg$Svg$rect,
			_Utils_ap(
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$x(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellX(t))),
						$elm$svg$Svg$Attributes$y(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellY(t))),
						$elm$svg$Svg$Attributes$width(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize)),
						$elm$svg$Svg$Attributes$height(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize)),
						$elm$svg$Svg$Attributes$fill('transparent'),
						$elm$svg$Svg$Attributes$class(
						hasTrap ? 'hit has-trap' : ($author$project$Domain$Pond$isWater(t) ? 'hit' : '')),
						$elm$svg$Svg$Events$onClick(
						config.cU(t.b_)),
						$elm$svg$Svg$Events$onMouseDown(
						config.cW(t.b_)),
						$elm$svg$Svg$Events$onMouseUp(
						config.cX(t.b_))
					]),
				_Utils_ap(
					(!_Utils_eq(config.h, $elm$core$Maybe$Nothing)) ? _List_fromArray(
						[
							$elm$svg$Svg$Events$onMouseOver(
							config.cV(
								$elm$core$Maybe$Just(t.b_)))
						]) : _List_Nil,
					hasTrap ? _List_fromArray(
						[
							A2(
							$elm$svg$Svg$Events$preventDefaultOn,
							'touchstart',
							$elm$json$Json$Decode$succeed(
								_Utils_Tuple2(
									config.c$(t.b_),
									true)))
						]) : _List_Nil)),
			_List_Nil);
	});
var $elm$svg$Svg$Attributes$id = _VirtualDom_attribute('id');
var $author$project$View$PondView$depthColor = function (depth) {
	var k = A3($elm$core$Basics$clamp, 0, 1, depth / 1.6);
	var mix = F2(
		function (a, b) {
			return $elm$core$String$fromInt(
				$elm$core$Basics$round(a + ((b - a) * k)));
		});
	return 'rgb(' + (A2(mix, 150, 30) + (',' + (A2(mix, 205, 100) + (',' + (A2(mix, 215, 150) + ')')))));
};
var $author$project$View$PondView$legend = F3(
	function (adultUnit, juvenileUnit, burrowUnit) {
		var y = $author$project$View$PondView$height + 17;
		var unitText = function (u) {
			return (u === 1) ? '1匹' : ($elm$core$String$fromInt(u) + '匹');
		};
		return A2(
			$elm$svg$Svg$g,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$class('legend')
				]),
			_List_fromArray(
				[
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('0'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f($author$project$View$PondView$height)),
							$elm$svg$Svg$Attributes$width(
							$author$project$View$PondView$f($author$project$View$PondView$width)),
							$elm$svg$Svg$Attributes$height('26'),
							$elm$svg$Svg$Attributes$fill('#fbf8f1')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$ellipse,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx('14'),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(y - 4)),
							$elm$svg$Svg$Attributes$rx('4'),
							$elm$svg$Svg$Attributes$ry('2.4'),
							$elm$svg$Svg$Attributes$fill('#c62828')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('24'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text(
							'成体 = ' + unitText(adultUnit))
						])),
					A2(
					$elm$svg$Svg$circle,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx('134'),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(y - 4)),
							$elm$svg$Svg$Attributes$r('1.6'),
							$elm$svg$Svg$Attributes$fill('#ef6c5a')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('142'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text(
							'稚ザリ = ' + unitText(juvenileUnit))
						])),
					A2(
					$elm$svg$Svg$circle,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx('262'),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(y - 4)),
							$elm$svg$Svg$Attributes$r('2.6'),
							$elm$svg$Svg$Attributes$fill('#2e1f12'),
							$elm$svg$Svg$Attributes$stroke('#b33')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('272'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text(
							'巣穴 = ' + unitText(burrowUnit))
						])),
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('380'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y - 9)),
							$elm$svg$Svg$Attributes$width('10'),
							$elm$svg$Svg$Attributes$height('8'),
							$elm$svg$Svg$Attributes$rx('2'),
							$elm$svg$Svg$Attributes$fill('#f2c14e'),
							$elm$svg$Svg$Attributes$stroke('#5a4300')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('396'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('罠')
						])),
					A2(
					$elm$svg$Svg$ellipse,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$cx('432'),
							$elm$svg$Svg$Attributes$cy(
							$author$project$View$PondView$f(y - 4)),
							$elm$svg$Svg$Attributes$rx('4'),
							$elm$svg$Svg$Attributes$ry('2.6'),
							$elm$svg$Svg$Attributes$fill('#64a84a')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('440'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('水草')
						])),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('490'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('浅')
						])),
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('506'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y - 10)),
							$elm$svg$Svg$Attributes$width('14'),
							$elm$svg$Svg$Attributes$height('10'),
							$elm$svg$Svg$Attributes$fill(
							$author$project$View$PondView$depthColor(0.1))
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('520'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y - 10)),
							$elm$svg$Svg$Attributes$width('14'),
							$elm$svg$Svg$Attributes$height('10'),
							$elm$svg$Svg$Attributes$fill(
							$author$project$View$PondView$depthColor(0.8))
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('534'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y - 10)),
							$elm$svg$Svg$Attributes$width('14'),
							$elm$svg$Svg$Attributes$height('10'),
							$elm$svg$Svg$Attributes$fill(
							$author$project$View$PondView$depthColor(1.6))
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('552'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('深')
						])),
					A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('580'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y - 10)),
							$elm$svg$Svg$Attributes$width('14'),
							$elm$svg$Svg$Attributes$height('10'),
							$elm$svg$Svg$Attributes$fill('#6e5233')
						]),
					_List_Nil),
					A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x('598'),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y))
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text('干上がった池底')
						]))
				]));
	});
var $author$project$Domain$Water$turbidity = function (_v0) {
	var c = _v0;
	return c.ag;
};
var $author$project$Domain$World$turbidity = function (w) {
	return $author$project$Domain$Water$turbidity(w.R);
};
var $author$project$View$PondView$murk = F3(
	function (world, dd, t) {
		var _v0 = A2($author$project$Domain$Pond$footing, dd, t);
		if (!_v0.$) {
			var d = _v0.a;
			return $author$project$Domain$Pond$isWater(t) ? $elm$core$Maybe$Just(
				A2(
					$elm$svg$Svg$rect,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x(
							$author$project$View$PondView$f(
								$author$project$View$PondView$cellX(t))),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(
								$author$project$View$PondView$cellY(t))),
							$elm$svg$Svg$Attributes$width(
							$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
							$elm$svg$Svg$Attributes$height(
							$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
							$elm$svg$Svg$Attributes$fill('#8c7a45'),
							$elm$svg$Svg$Attributes$opacity(
							$elm$core$String$fromFloat(
								A3(
									$elm$core$Basics$clamp,
									0,
									0.85,
									$author$project$Domain$World$turbidity(world) * (0.45 + (0.5 * d))))),
							$elm$svg$Svg$Attributes$pointerEvents('none')
						]),
					_List_Nil)) : $elm$core$Maybe$Nothing;
		} else {
			return $elm$core$Maybe$Nothing;
		}
	});
var $author$project$View$PondView$natives = F3(
	function (world, dd, day) {
		var wet = $elm$core$Array$fromList(
			A2(
				$elm$core$List$filter,
				function (t) {
					return !_Utils_eq(
						A2($author$project$Domain$Pond$footing, dd, t),
						$author$project$Domain$Pond$Exposed);
				},
				A2($elm$core$List$map, $author$project$Domain$Pond$waterTile, $author$project$Domain$Pond$waterCells)));
		var n = $elm$core$Array$length(wet);
		var loach = F3(
			function (x, y, angle) {
				return A2(
					$elm$svg$Svg$g,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$transform(
							'translate(' + ($author$project$View$PondView$f(x) + (',' + ($author$project$View$PondView$f(y) + (') rotate(' + ($author$project$View$PondView$f(angle) + ')'))))))
						]),
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$path,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$d('M -6 0 Q -3 -2 0 0 T 6 0'),
									$elm$svg$Svg$Attributes$stroke('#8d6e4f'),
									$elm$svg$Svg$Attributes$strokeWidth('2.2'),
									$elm$svg$Svg$Attributes$fill('none'),
									$elm$svg$Svg$Attributes$strokeLinecap('round')
								]),
							_List_Nil)
						]));
			});
		var icon = F4(
			function (species, unit, maxIcons, draw) {
				var salt = function () {
					switch (species) {
						case 0:
							return 1;
						case 1:
							return 2;
						case 2:
							return 3;
						case 3:
							return 4;
						case 4:
							return 5;
						case 5:
							return 6;
						default:
							return 7;
					}
				}();
				var count = A2(
					$elm$core$Basics$min,
					maxIcons,
					$elm$core$Basics$ceiling(
						A2($author$project$Domain$Natives$get, species, world.cT) / unit));
				return (!n) ? _List_Nil : A2(
					$elm$core$List$filterMap,
					function (k) {
						return A2(
							$elm$core$Maybe$map,
							function (t) {
								return A3(
									draw,
									($author$project$View$PondView$cellX(t) + 4) + (22 * $author$project$View$PondView$hash((k * 3) + day)),
									($author$project$View$PondView$cellY(t) + 4) + (22 * $author$project$View$PondView$hash((k * 5) + day)),
									360 * $author$project$View$PondView$hash((k + salt) + ((day / 2) | 0)));
							},
							A2(
								$elm$core$Array$get,
								$elm$core$Basics$floor(
									$author$project$View$PondView$hash(((salt * 1000) + (k * 37)) + ((day / 3) | 0)) * n),
								wet));
					},
					A2($elm$core$List$range, 1, count));
			});
		var fish = F5(
			function (color, len, x, y, angle) {
				return A2(
					$elm$svg$Svg$g,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$transform(
							'translate(' + ($author$project$View$PondView$f(x) + (',' + ($author$project$View$PondView$f(y) + (') rotate(' + ($author$project$View$PondView$f(angle) + ')'))))))
						]),
					_List_fromArray(
						[
							A2(
							$elm$svg$Svg$ellipse,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$cx('0'),
									$elm$svg$Svg$Attributes$cy('0'),
									$elm$svg$Svg$Attributes$rx(
									$author$project$View$PondView$f(len)),
									$elm$svg$Svg$Attributes$ry(
									$author$project$View$PondView$f(len * 0.38)),
									$elm$svg$Svg$Attributes$fill(color),
									$elm$svg$Svg$Attributes$opacity('0.9')
								]),
							_List_Nil),
							A2(
							$elm$svg$Svg$polygon,
							_List_fromArray(
								[
									$elm$svg$Svg$Attributes$points(
									$author$project$View$PondView$f(-len) + (',0 ' + ($author$project$View$PondView$f((-len) * 1.6) + (',' + ($author$project$View$PondView$f((-len) * 0.5) + (' ' + ($author$project$View$PondView$f((-len) * 1.6) + (',' + $author$project$View$PondView$f(len * 0.5))))))))),
									$elm$svg$Svg$Attributes$fill(color)
								]),
							_List_Nil)
						]));
			});
		var emoji = F5(
			function (size, symbol, x, y, _v0) {
				return A2(
					$elm$svg$Svg$text_,
					_List_fromArray(
						[
							$elm$svg$Svg$Attributes$x(
							$author$project$View$PondView$f(x)),
							$elm$svg$Svg$Attributes$y(
							$author$project$View$PondView$f(y)),
							$elm$svg$Svg$Attributes$fontSize(
							$author$project$View$PondView$f(size)),
							$elm$svg$Svg$Attributes$textAnchor('middle')
						]),
					_List_fromArray(
						[
							$elm$svg$Svg$text(symbol)
						]));
			});
		var carp = A2(
			$elm$core$List$filterMap,
			function (k) {
				return A2(
					$elm$core$Maybe$map,
					function (t) {
						return A5(
							fish,
							'#e08a3c',
							9,
							$author$project$View$PondView$cellX(t) + 15,
							$author$project$View$PondView$cellY(t) + 15,
							360 * $author$project$View$PondView$hash(k + day));
					},
					A2(
						$elm$core$Array$get,
						$elm$core$Basics$floor(
							$author$project$View$PondView$hash((9000 + (k * 41)) + day) * A2($elm$core$Basics$max, 1, n)),
						wet));
			},
			A2($elm$core$List$range, 1, world.bB));
		return $elm$core$List$concat(
			_List_fromArray(
				[
					A4(
					icon,
					6,
					40,
					12,
					A2(emoji, 9, '🐌')),
					A4(icon, 2, 15, 12, loach),
					A4(
					icon,
					1,
					12,
					12,
					A2(fish, '#7c8c6e', 6)),
					A4(
					icon,
					0,
					25,
					20,
					A2(fish, '#d8e6f0', 3)),
					A4(
					icon,
					5,
					120,
					14,
					F3(
						function (x, y, a) {
							return A5(fish, '#6b8e23', 2.5, x, y, a);
						})),
					A4(
					icon,
					4,
					4,
					10,
					A2(emoji, 11, '🦗')),
					A4(
					icon,
					3,
					2,
					10,
					A2(emoji, 11, '🪲')),
					carp
				]));
	});
var $elm$svg$Svg$Attributes$offset = _VirtualDom_attribute('offset');
var $author$project$View$PondView$plants = F2(
	function (world, t) {
		var _v0 = A2($author$project$View$PondView$patchOf, world, t);
		if (!_v0.$) {
			var p = _v0.a;
			var n = $elm$core$Basics$round(p.bJ * 6);
			return A2(
				$elm$core$List$map,
				function (k) {
					var seed = (t.cq * 31) + (k * 7);
					return A2(
						$elm$svg$Svg$ellipse,
						_List_fromArray(
							[
								$elm$svg$Svg$Attributes$cx(
								$author$project$View$PondView$f(
									($author$project$View$PondView$cellX(t) + 3) + (24 * $author$project$View$PondView$hash(seed)))),
								$elm$svg$Svg$Attributes$cy(
								$author$project$View$PondView$f(
									($author$project$View$PondView$cellY(t) + 3) + (24 * $author$project$View$PondView$hash(seed + 1)))),
								$elm$svg$Svg$Attributes$rx(
								$author$project$View$PondView$f(
									3 + (3 * $author$project$View$PondView$hash(seed + 2)))),
								$elm$svg$Svg$Attributes$ry(
								$author$project$View$PondView$f(
									2 + (2 * $author$project$View$PondView$hash(seed + 3)))),
								$elm$svg$Svg$Attributes$fill(
								(!A2($elm$core$Basics$modBy, 2, k)) ? '#3f8f3a' : '#64a84a'),
								$elm$svg$Svg$Attributes$opacity('0.85')
							]),
						_List_Nil);
				},
				A2($elm$core$List$range, 1, n));
		} else {
			return _List_Nil;
		}
	});
var $author$project$View$PondView$popup = function (p) {
	var t = $author$project$Domain$Pond$tileAt(p.b_);
	return A2(
		$elm$svg$Svg$text_,
		_List_fromArray(
			[
				$elm$svg$Svg$Attributes$x(
				$author$project$View$PondView$f(
					$author$project$View$PondView$cellX(t) + 15)),
				$elm$svg$Svg$Attributes$y(
				$author$project$View$PondView$f(
					$author$project$View$PondView$cellY(t) - (p.g * 0.02))),
				$elm$svg$Svg$Attributes$textAnchor('middle'),
				$elm$svg$Svg$Attributes$class('popup'),
				$elm$svg$Svg$Attributes$opacity(
				$author$project$View$PondView$f(
					A3($elm$core$Basics$clamp, 0, 1, 1 - (p.g / 1500))))
			]),
		_List_fromArray(
			[
				$elm$svg$Svg$text(p.u)
			]));
};
var $elm$svg$Svg$radialGradient = $elm$svg$Svg$trustedNode('radialGradient');
var $author$project$View$PondView$seasonTint = function (season) {
	if (season === 3) {
		return A2(
			$elm$svg$Svg$rect,
			_List_fromArray(
				[
					$elm$svg$Svg$Attributes$x('0'),
					$elm$svg$Svg$Attributes$y('0'),
					$elm$svg$Svg$Attributes$width(
					$author$project$View$PondView$f($author$project$View$PondView$width)),
					$elm$svg$Svg$Attributes$height(
					$author$project$View$PondView$f($author$project$View$PondView$height)),
					$elm$svg$Svg$Attributes$fill('#e8f0ff'),
					$elm$svg$Svg$Attributes$opacity('0.18'),
					$elm$svg$Svg$Attributes$pointerEvents('none')
				]),
			_List_Nil);
	} else {
		return $elm$svg$Svg$text('');
	}
};
var $elm$svg$Svg$stop = $elm$svg$Svg$trustedNode('stop');
var $elm$svg$Svg$Attributes$stopColor = _VirtualDom_attribute('stop-color');
var $elm$svg$Svg$Attributes$stopOpacity = _VirtualDom_attribute('stop-opacity');
var $elm$json$Json$Decode$field = _Json_decodeField;
var $elm$json$Json$Decode$at = F2(
	function (fields, decoder) {
		return A3($elm$core$List$foldr, $elm$json$Json$Decode$field, decoder, fields);
	});
var $elm$json$Json$Decode$float = _Json_decodeFloat;
var $elm$svg$Svg$Events$on = $elm$html$Html$Events$on;
var $author$project$View$PondView$touchDragEvents = function (config) {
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
	var _v0 = config.h;
	if (!_v0.$) {
		return _List_fromArray(
			[
				A2(
				$elm$svg$Svg$Events$preventDefaultOn,
				'touchmove',
				point(config.c_)),
				A2(
				$elm$svg$Svg$Events$preventDefaultOn,
				'touchend',
				point(config.cZ)),
				A2(
				$elm$svg$Svg$Events$on,
				'touchcancel',
				$elm$json$Json$Decode$succeed(config.cY))
			]);
	} else {
		return _List_Nil;
	}
};
var $author$project$View$PondView$unitFor = F2(
	function (maxDots, count) {
		return A2(
			$elm$core$Basics$max,
			1,
			$elm$core$Basics$ceiling(count / maxDots));
	});
var $author$project$View$PondView$volunteers = function (world) {
	return A2(
		$elm$core$List$map,
		function (k) {
			return A2(
				$elm$svg$Svg$text_,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$x(
						$author$project$View$PondView$f(
							30 + (k * A2(
								$elm$core$Basics$min,
								42,
								660 / A2($elm$core$Basics$max, 1, world.m.by - 1))))),
						$elm$svg$Svg$Attributes$y(
						$author$project$View$PondView$f($author$project$View$PondView$height - 6)),
						$elm$svg$Svg$Attributes$fontSize('18'),
						$elm$svg$Svg$Attributes$textAnchor('middle')
					]),
				_List_fromArray(
					[
						$elm$svg$Svg$text('🧑\u200D🌾')
					]));
		},
		A2($elm$core$List$range, 0, world.m.by - 1));
};
var $author$project$View$PondView$wariness = F2(
	function (world, t) {
		var w = A2(
			$elm$core$Maybe$withDefault,
			1,
			A2(
				$elm$core$Maybe$map,
				function (c) {
					return A2($author$project$Domain$World$wariness, c, world);
				},
				t.bU));
		return (w < 0.95) ? $elm$core$Maybe$Just(
			A2(
				$elm$svg$Svg$rect,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$x(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellX(t))),
						$elm$svg$Svg$Attributes$y(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellY(t))),
						$elm$svg$Svg$Attributes$width(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize)),
						$elm$svg$Svg$Attributes$height(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize)),
						$elm$svg$Svg$Attributes$fill('#8a6a3a'),
						$elm$svg$Svg$Attributes$opacity(
						$elm$core$String$fromFloat(0.7 * (1 - w))),
						$elm$svg$Svg$Attributes$pointerEvents('none')
					]),
				_List_Nil)) : $elm$core$Maybe$Nothing;
	});
var $author$project$View$PondView$waterTile = F2(
	function (dd, t) {
		if ($author$project$Domain$Pond$isWater(t)) {
			var fill = function () {
				var _v0 = A2($author$project$Domain$Pond$footing, dd, t);
				if (_v0.$ === 1) {
					return (_Utils_cmp(t.aQ - dd, -0.3) > 0) ? '#6e5233' : '#8f7250';
				} else {
					var d = _v0.a;
					return $author$project$View$PondView$depthColor(d);
				}
			}();
			return A2(
				$elm$svg$Svg$rect,
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$x(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellX(t))),
						$elm$svg$Svg$Attributes$y(
						$author$project$View$PondView$f(
							$author$project$View$PondView$cellY(t))),
						$elm$svg$Svg$Attributes$width(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
						$elm$svg$Svg$Attributes$height(
						$author$project$View$PondView$f($author$project$View$PondView$cellSize + 0.6)),
						$elm$svg$Svg$Attributes$fill(fill)
					]),
				_List_Nil);
		} else {
			return $elm$svg$Svg$text('');
		}
	});
var $author$project$View$PondView$view = F2(
	function (config, world) {
		var totals = $author$project$Domain$World$crayfishTotals(world);
		var tilesList = $author$project$Domain$Pond$allTiles;
		var season = $author$project$Domain$Calendar$season(world.j);
		var juvenileUnit = A2($author$project$View$PondView$unitFor, 500, totals.aV);
		var dd = $author$project$Domain$World$drawdownNow(world);
		var day = $author$project$Domain$Calendar$daysElapsed(world.j);
		var burrowUnit = A2($author$project$View$PondView$unitFor, 250, totals.cD);
		var adultUnit = A2($author$project$View$PondView$unitFor, 700, totals.bW);
		return A2(
			$elm$svg$Svg$svg,
			_Utils_ap(
				_List_fromArray(
					[
						$elm$svg$Svg$Attributes$viewBox(
						'0 0 ' + ($elm$core$String$fromFloat($author$project$View$PondView$width) + (' ' + $elm$core$String$fromFloat($author$project$View$PondView$height + 26)))),
						$elm$svg$Svg$Attributes$class(
						_Utils_eq(config.h, $elm$core$Maybe$Nothing) ? 'pond-svg' : 'pond-svg dragging'),
						$elm$svg$Svg$Attributes$id('pond-svg')
					]),
				$author$project$View$PondView$touchDragEvents(config)),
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
									$elm$svg$Svg$Attributes$id('shine')
								]),
							_List_fromArray(
								[
									A2(
									$elm$svg$Svg$stop,
									_List_fromArray(
										[
											$elm$svg$Svg$Attributes$offset('0%'),
											$elm$svg$Svg$Attributes$stopColor('#ffffff'),
											$elm$svg$Svg$Attributes$stopOpacity('0.25')
										]),
									_List_Nil),
									A2(
									$elm$svg$Svg$stop,
									_List_fromArray(
										[
											$elm$svg$Svg$Attributes$offset('100%'),
											$elm$svg$Svg$Attributes$stopColor('#ffffff'),
											$elm$svg$Svg$Attributes$stopOpacity('0')
										]),
									_List_Nil)
								]))
						])),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						$author$project$View$PondView$groundTile(season),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						$author$project$View$PondView$waterTile(dd),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						$author$project$View$PondView$decoration(season),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						$author$project$View$PondView$plants(world),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$filterMap,
						A2($author$project$View$PondView$murk, world, dd),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						A2($author$project$View$PondView$burrows, world, burrowUnit),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondView$natives, world, dd, day)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$concatMap,
						A5($author$project$View$PondView$crayfishDots, world, dd, day, adultUnit, juvenileUnit),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						function (_v0) {
							var c = _v0.a;
							var tr = _v0.b;
							return A3(
								$author$project$View$PondView$trap,
								$author$project$View$PondView$dimIf(
									_Utils_eq(
										config.h,
										$elm$core$Maybe$Just(
											$author$project$Domain$Pond$cellOf(c)))),
								A3($author$project$View$PondView$uncollected, config.cG, world, c),
								_Utils_Tuple2(c, tr));
						},
						$author$project$Domain$WaterDict$toList(world.bR))),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A3($author$project$View$PondView$dragGhost, config, world, dd)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					$author$project$View$PondView$volunteers(world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2($author$project$View$PondView$crewRounds, config.cG, world)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$filterMap,
						$author$project$View$PondView$wariness(world),
						tilesList)),
					$author$project$View$PondView$seasonTint(season),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2(
						$elm$core$List$map,
						A2($author$project$View$PondView$hitArea, config, world),
						tilesList)),
					A2(
					$elm$svg$Svg$g,
					_List_Nil,
					A2($elm$core$List$map, $author$project$View$PondView$popup, config.J)),
					A3($author$project$View$PondView$legend, adultUnit, juvenileUnit, burrowUnit)
				]));
	});
var $author$project$Main$view = function (model) {
	var _v0 = model.aG;
	if (!_v0) {
		return $author$project$Main$titleScreen;
	} else {
		return A2(
			$elm$html$Html$div,
			_List_fromArray(
				[
					$elm$html$Html$Attributes$class('game')
				]),
			_List_fromArray(
				[
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('play')
						]),
					_List_fromArray(
						[
							$author$project$Main$header(model),
							A2(
							$elm$html$Html$div,
							_List_fromArray(
								[
									$elm$html$Html$Attributes$class('stage')
								]),
							_List_fromArray(
								[
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('pond-area')
										]),
									_List_fromArray(
										[
											A2(
											$elm$html$Html$div,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('pond-wrap')
												]),
											_List_fromArray(
												[
													A2(
													$author$project$View$PondView$view,
													{
														cG: model.A,
														h: A2($elm$core$Maybe$map, $author$project$Domain$Pond$cellOf, model.h),
														ab: model.ab,
														cU: $author$project$Main$ClickCell,
														cV: $author$project$Main$HoverCell,
														cW: $author$project$Main$PressCell,
														cX: $author$project$Main$DropOnCell,
														cY: $author$project$Main$CancelDrag,
														cZ: $author$project$Main$TouchEndAt,
														c_: $author$project$Main$TouchMoveTo,
														c$: $author$project$Main$TouchStartCell,
														J: model.J
													},
													model.a),
													$author$project$Main$toastView(model)
												]))
										])),
									A2(
									$elm$html$Html$div,
									_List_fromArray(
										[
											$elm$html$Html$Attributes$class('side')
										]),
									_List_fromArray(
										[
											$author$project$Main$crayfishPanel(model.a),
											$author$project$Main$latestLog(model),
											A2(
											$elm$html$Html$a,
											_List_fromArray(
												[
													$elm$html$Html$Attributes$class('more-link'),
													$elm$html$Html$Attributes$href('#more')
												]),
											_List_fromArray(
												[
													$elm$html$Html$text('📊 くわしい情報・グラフ（下へ） ▼')
												]))
										]))
								])),
							$author$project$Main$toolbar(model)
						])),
					A2(
					$elm$html$Html$div,
					_List_fromArray(
						[
							$elm$html$Html$Attributes$class('more'),
							$elm$html$Html$Attributes$id('more')
						]),
					_List_fromArray(
						[
							$author$project$Main$goalsPanel(model.a),
							$author$project$Main$chartsPanel(model.a),
							$author$project$Main$logView(model)
						])),
					$author$project$Main$levelUpView(model),
					$author$project$Main$planView(model),
					$author$project$Main$dialogView(model)
				]));
	}
};
var $author$project$Main$main = $elm$browser$Browser$element(
	{cN: $author$project$Main$init, c4: $author$project$Main$subscriptions, c9: $author$project$Main$update, da: $author$project$Main$view});
_Platform_export({'Main':{'init':$author$project$Main$main($elm$json$Json$Decode$int)(0)}});}(this));