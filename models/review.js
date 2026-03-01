const mongoose = require("mongoose");

const ReviewSchema = new mongoose.Schema(
  {
    rating: {
      type: Number,
      required: [true, "Please enter rating"],
      min: 1, 
      max: 5
    },
    title: {
      type: String,
      trim: true,
      required: [true, "Please enter review title"],
      maxlength: [50, "Your comment should have 50 characters or less"],
    },
    comment: {
      type: String,
      maxlength: [500, "Your comment should have 500 characters or less"],
    },
    user: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
    },
    product: {
      type: mongoose.Types.ObjectId,
      ref: "product",
      required: true,
    },
  },
  { timestamps: true },
);
ReviewSchema.index({product: 1, user: 1}, {unique: true})

ReviewSchema.statics.calculateAverageRating = async function (productId) {
  const result = await this.aggregate([
    {$match: {product: productId}},
    {$group: 
      { _id: productId,
        averageRating: {$avg: '$rating'},
        numberOfReviews: {$sum: 1},
      }
    }
  ])
  console.log(result);
  
  try {
    const updated = await this.model('product').findOneAndUpdate({_id: productId}, 
      {averageRating: Math.ceil(result[0]?.averageRating || 0),
        numberOfReviews: result[0]?.numOfReviews
      }
    )
    console.log(updated.numberOfReviews);
    
  } catch (error) {
    console.log(error)
  }
}

ReviewSchema.post('save', async function () {
  await this.constructor.calculateAverageRating(this.product)
  console.log('post save hook called');
})
ReviewSchema.post('remove', async function () {
  await this.constructor.calculateAverageRating(this.product)
  console.log('post remove hook called');
})



const review = mongoose.model('Review', ReviewSchema)

module.exports = review