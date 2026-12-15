module.exports = function softDelete(schema){
    schema.pre(/^(find|count)/,function (){
        const options = this.getOptions();
        const filter = this.getFilter();
        if(!options.withDeleted && filter.isDeleted === undefined){
            this.where({isDeleted:false});
        }
    });
}
