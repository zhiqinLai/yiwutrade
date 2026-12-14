var sourcingRange = [{
    name: '< 10,000 USD',
    id: 10
},
{
    name: '10,000~100,000 USD',
    id: 100
},
{
    name: '100,000~300,000 USD',
    id: 300
},
{
    name: '300,000~500,000U USD',
    id: 500
},
{
    name: '500,000~1 Million USD',
    id: 1000
},
{
    name: '1 Million~5 Million USD',
    id: 5000
},
{
    name: '>5 Million USD',
    id: 6000
},
]

var frequencyRange = [{
    name: 'Less than one month',
    id: 29
},
{
    name: 'One month',
    id: 30
},
{
    name: 'One quarter',
    id: 120
},
{
    name: 'Half a year',
    id: 180
},
{
    name: 'One year',
    id: 360
},
{
    name: 'Longer than one year',
    id: 365
},
]

var businessTypeRange = [{
    name: 'Retailer',
    value: 1,
},
{
    name: 'Wholesaler/Distributor',
    value: 2
},
{
    name: 'Trading company',
    value: 3
},
{
    name: 'Factory',
    value: 4
},
{
    name: 'Goverment/Association',
    value: 5
},
{
    name: 'Buying office',
    value: 6
},
{
    name: 'Online store',
    value: 7
},
{
    name: 'individual',
    value: 8
},
{
    name: 'Other',
    value: 9
},
]

export {
    sourcingRange,
    frequencyRange,
    businessTypeRange
}