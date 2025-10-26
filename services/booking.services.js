const Booking = require('../models/booking.model');
const Show = require('../models/show.model');

const { STATUS } = require('../utils/constants');

const createBooking = async (data) => {
    try {
        // Find the show using showId only
        const show = await Show.findById(data.showId);
        if (!show) {
            throw { err: "No show found for the given showId", code: STATUS.NOT_FOUND };
        }

        // Optional: Verify theatreId and movieId match the show
        if (show.theatreId.toString() !== data.theatreId) {
            throw { err: "TheatreId does not match the show", code: STATUS.UNPROCESSABLE_ENTITY };
        }
        if (show.movieId.toString() !== data.movieId) {
            throw { err: "MovieId does not match the show", code: STATUS.UNPROCESSABLE_ENTITY };
        }

        // Calculate totalCost
        data.totalCost = data.noOfSeats * show.price;

        // Create booking
        const booking = await Booking.create(data);

        // Populate references for response
        return await booking.populate('movieId theatreId showId');
    } catch (error) {
        console.log(error);

        if (error.name === 'ValidationError') {
            let err = {};
            Object.keys(error.errors).forEach(key => {
                err[key] = error.errors[key].message;
            });
            throw { err: err, code: STATUS.UNPROCESSABLE_ENTITY };
        }

        throw error;
    }
};

module.exports = {
    createBooking
};
