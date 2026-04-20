class DataCorrectionRequestsController < ApplicationController
  def create
    @request = DataCorrectionRequest.new(
      champion_id: params[:champion_id],
      user: current_user,
      description: params[:description]
    )
    if @request.save
      render json: { message: "Thank you! We'll review this." }
    else
      render json: { error: "Could not submit." }, status: :unprocessable_entity
    end
  end
end
