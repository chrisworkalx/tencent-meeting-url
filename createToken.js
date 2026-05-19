function createToken(t) {

    const ls = localStorage.getItem('EXH__PRODUCTION__3.6.2__COMMON__LOCAL__KEY__');
    const dafaultParseValue = JSON.parse(ls);
    const tokenValue = dafaultParseValue.value.TOKEN__;

    const mergeValue = {

        ...dafaultParseValue,
        value: {

            ...dafaultParseValue.value,
            TOKEN__: {
                ...tokenValue,
                value: t
            }
            
        }
    }

    localStorage.setItem("EXH__PRODUCTION__3.6.2__COMMON__LOCAL__KEY__", JSON.stringify(mergeValue))
}