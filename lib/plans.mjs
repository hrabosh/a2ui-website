export const choices = {
    group: ['category','location','status'],
    measure: ['amount','count'],
    view: ['chart','board','table'],
    sort: ['newest','oldest','highest','lowest','name'],
    city: ['all','Prague','Brno','Olomouc','Pilsen']
};
export const allowed = value => Boolean(value && typeof value === 'object'
    && Object.keys(value).length === Object.keys(choices).length
    && Object.entries(choices).every(([key, options]) => options.includes(value[key])));

export function interpret(input) {
    const s = input.toLowerCase();
    const city = choices.city.slice(1).find(name => s.includes(name.toLowerCase())) || 'all';
    if (city === 'all' && !/order|sales|value|revenue|amount|category|categories|city|cities|status|board|table|chart|trend|location|count|product/.test(s)) return null;
    return {
        city,
        group: /status|delivery|shipment/.test(s) ? 'status' : /cit(y|ies)|location/.test(s) ? 'location' : 'category',
        measure: /count|number|how many|volume/.test(s) ? 'count' : 'amount',
        view: /\bboard\b|kanban|lanes/.test(s) ? 'board' : /table only|just (a )?table|list only/.test(s) ? 'table' : 'chart',
        sort: /highest|largest|biggest|descending|most expensive/.test(s) ? 'highest' : /lowest|smallest|cheapest/.test(s) ? 'lowest' : /oldest/.test(s) ? 'oldest' : /alphabet|by name/.test(s) ? 'name' : 'newest',
    };
}

export function layout(plan) {
    if (!allowed(plan)) throw new Error('Unsupported layout.');
    const {view, measure, sort, group, city} = plan;
    const label = measure === 'amount' ? 'Order value' : 'Order count';
    const dimension = {category:'category',location:'city',status:'status'}[group];
    return [
        ['DataFilters','Filter orders',{location:city,month:'all',query:''}],
        ['DataMetrics','Order summary',{}],
        ...(view === 'board' ? [['DataBoard','Orders by ' + dimension,{group}]]
            : view === 'chart' ? [['DataTrend',label + ' by month',{measure}],['DataBars',label + ' by ' + dimension,{group,measure}]] : []),
        ['DataGrid','Orders',{pageSize:'5',sort}],
    ];
}
